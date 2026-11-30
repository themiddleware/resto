"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "./types";

export type SaleItemInput = {
  menuItemId: string;
  quantity: number;
  notes?: string;
};

export type CreateSaleInput = {
  items: SaleItemInput[];
  paymentMethod: string;
  mobileProvider?: string;
  customerName?: string;
  type?: string;
  discount?: number;
  amountPaid?: number;
  notes?: string;
  orderId?: string | null;
};

export type SaleResult = ActionResult & {
  saleId?: string;
  receiptNumber?: string;
  total?: number;
  change?: number;
  paid?: number;
};

export type SessionResult = ActionResult & { sessionId?: string };

export type CashCloseResult = ActionResult & {
  expected?: number;
  difference?: number;
  saleCount?: number;
};

const REVALIDATE_PATHS = [
  "/dashboard",
  "/dashboard/caisse",
  "/dashboard/caisse/ventes",
  "/dashboard/orders",
  "/dashboard/stock",
];

function refreshAll() {
  REVALIDATE_PATHS.forEach((path) => revalidatePath(path));
}

async function getOpenSession(restaurantId: string) {
  return prisma.cashSession.findFirst({
    where: { restaurantId, closedAt: null },
    orderBy: { openedAt: "desc" },
  });
}

/* ------------------------------------------------------------------ */
/*  Sessions de caisse                                                 */
/* ------------------------------------------------------------------ */

export async function openCashSession(
  openingFloat: number,
  notes?: string
): Promise<SessionResult> {
  const user = await requireUser();

  const alreadyOpen = await getOpenSession(user.restaurantId);
  if (alreadyOpen) {
    return { ok: true, sessionId: alreadyOpen.id };
  }
  if (!Number.isFinite(openingFloat) || openingFloat < 0) {
    return { ok: false, error: "Fond de caisse invalide." };
  }

  const session = await prisma.cashSession.create({
    data: {
      restaurantId: user.restaurantId,
      cashierId: user.id,
      cashierName: user.name,
      openingFloat,
      notes: notes?.trim() || null,
    },
  });

  refreshAll();
  return { ok: true, sessionId: session.id };
}

export async function closeCashSession(
  sessionId: string,
  closingAmount: number,
  notes?: string
): Promise<CashCloseResult> {
  const user = await requireUser();

  const session = await prisma.cashSession.findFirst({
    where: { id: sessionId, restaurantId: user.restaurantId, closedAt: null },
  });
  if (!session) {
    return { ok: false, error: "Session introuvable ou déjà clôturée." };
  }
  if (!Number.isFinite(closingAmount) || closingAmount < 0) {
    return { ok: false, error: "Montant compté invalide." };
  }

  const agg = await prisma.sale.aggregate({
    where: { restaurantId: user.restaurantId, sessionId, status: "COMPLETED" },
    _sum: { total: true },
    _count: true,
  });

  const expected = session.openingFloat + (agg._sum.total ?? 0);
  const combinedNotes = [session.notes, notes?.trim()].filter(Boolean).join(" · ");

  await prisma.cashSession.update({
    where: { id: sessionId },
    data: {
      closingAmount,
      closedAt: new Date(),
      notes: combinedNotes || null,
    },
  });

  refreshAll();
  return {
    ok: true,
    expected,
    difference: Math.round((closingAmount - expected) * 100) / 100,
    saleCount: agg._count,
  };
}

/* ------------------------------------------------------------------ */
/*  Ventes                                                             */
/* ------------------------------------------------------------------ */

type PreparedItem = {
  menuItemId: string | null;
  name: string;
  quantity: number;
  unitPrice: number;
  notes: string | null;
};

export async function createSale(input: CreateSaleInput): Promise<SaleResult> {
  const user = await requireUser();
  const restaurantId = user.restaurantId;

  const session = await getOpenSession(restaurantId);
  if (!session) {
    return { ok: false, error: "Ouvrez la caisse avant d'enregistrer une vente." };
  }

  const paymentMethod =
    input.paymentMethod === "MOBILE_MONEY" ? "MOBILE_MONEY" : "CASH";

  let items: PreparedItem[] = [];
  let subtotal = 0;
  let discount = 0;
  let orderId: string | null = null;
  let type = "TAKEAWAY";

  if (input.orderId) {
    // Encaissement d'une commande existante : les articles et le total
    // sont repris tels quels (le serveur fait autorité).
    const order = await prisma.order.findFirst({
      where: { id: input.orderId, restaurantId },
      include: { items: true },
    });
    if (!order) return { ok: false, error: "Commande introuvable." };
    if (["PAID", "CANCELLED"].includes(order.status)) {
      return { ok: false, error: "Cette commande est déjà réglée ou annulée." };
    }
    if (order.items.length === 0) {
      return { ok: false, error: "Cette commande ne contient aucun article." };
    }

    items = order.items.map((i) => ({
      menuItemId: i.menuItemId,
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      notes: i.notes,
    }));
    subtotal = order.total;
    orderId = order.id;
    type = ["DINE_IN", "TAKEAWAY", "DELIVERY"].includes(order.type)
      ? order.type
      : "TAKEAWAY";
  } else {
    const clean = (input.items ?? []).filter((i) => i?.menuItemId && i.quantity > 0);
    if (clean.length === 0) {
      return { ok: false, error: "Ajoutez au moins un article à la vente." };
    }

    const ids = [...new Set(clean.map((i) => i.menuItemId))];
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: ids }, restaurantId },
    });
    if (menuItems.length !== ids.length) {
      return { ok: false, error: "Un article n'est plus disponible." };
    }
    const byId = new Map(menuItems.map((m) => [m.id, m]));

    // Regroupe les ajouts successifs d'un même article.
    const merged = new Map<string, SaleItemInput>();
    for (const line of clean) {
      const previous = merged.get(line.menuItemId);
      merged.set(line.menuItemId, {
        menuItemId: line.menuItemId,
        quantity: (previous?.quantity ?? 0) + line.quantity,
        notes: line.notes ?? previous?.notes,
      });
    }

    items = [...merged.values()].map((line) => {
      const menu = byId.get(line.menuItemId)!;
      return {
        menuItemId: menu.id,
        name: menu.name,
        quantity: line.quantity,
        unitPrice: menu.price, // prix serveur, jamais celui du client
        notes: line.notes?.trim() || null,
      };
    });
    subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    discount = Math.max(0, Math.min(Number(input.discount) || 0, subtotal));
    if (input.type === "DINE_IN" || input.type === "DELIVERY") type = input.type;
  }

  const total = Math.round((subtotal - discount) * 100) / 100;
  const paid =
    paymentMethod === "CASH"
      ? Number(input.amountPaid) > 0
        ? Number(input.amountPaid)
        : total
      : total;
  if (paid < total) {
    return { ok: false, error: `Montant insuffisant. Total à régler : ${total} FCFA.` };
  }
  const change = Math.round((paid - total) * 100) / 100;

  // Numéro de ticket séquentiel par jour et par restaurant.
  const now = new Date();
  const dayKey = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const prefix = `V-${dayKey}-`;
  const count = await prisma.sale.count({
    where: { restaurantId, receiptNumber: { startsWith: prefix } },
  });
  const receiptNumber = `${prefix}${String(count + 1).padStart(4, "0")}`;

  const sale = await prisma.sale.create({
    data: {
      restaurantId,
      sessionId: session.id,
      orderId,
      cashierId: user.id,
      cashierName: user.name,
      receiptNumber,
      customerName: input.customerName?.trim() || null,
      type,
      paymentMethod,
      mobileProvider:
        paymentMethod === "MOBILE_MONEY"
          ? input.mobileProvider?.trim() || "Mobile Money"
          : null,
      subtotal,
      discount,
      total,
      amountPaid: paid,
      change,
      notes: input.notes?.trim() || null,
      items: { create: items },
    },
  });

  if (orderId) {
    // La commande avait déjà décrémenté le stock à sa création.
    await prisma.order.update({ where: { id: orderId }, data: { status: "PAID" } });
    await prisma.orderItem.updateMany({
      where: { orderId },
      data: { status: "PAID" },
    });

    const paidOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: { tableId: true },
    });
    if (paidOrder?.tableId) {
      const stillOpen = await prisma.order.count({
        where: {
          tableId: paidOrder.tableId,
          status: { notIn: ["PAID", "CANCELLED"] },
        },
      });
      if (stillOpen === 0) {
        await prisma.diningTable
          .update({
            where: { id: paidOrder.tableId },
            data: { status: "FREE" },
          })
          .catch(() => {});
      }
    }
  } else {
    // Vente directe : on décrémente le stock lié aux articles vendus.
    const linked = await prisma.menuItem.findMany({
      where: { restaurantId, stockItemId: { not: null } },
      select: { id: true, stockItemId: true, stockQuantity: true },
    });
    const stockByItem = new Map(linked.map((m) => [m.id, m]));
    for (const line of items) {
      const menu = line.menuItemId ? stockByItem.get(line.menuItemId) : null;
      if (menu?.stockItemId) {
        await prisma.stockItem
          .update({
            where: { id: menu.stockItemId },
            data: { quantity: { decrement: menu.stockQuantity * line.quantity } },
          })
          .catch(() => {});
      }
    }
  }

  refreshAll();
  return {
    ok: true,
    saleId: sale.id,
    receiptNumber: sale.receiptNumber,
    total: sale.total,
    paid: sale.amountPaid,
    change: sale.change,
  };
}

export async function refundSale(saleId: string): Promise<ActionResult> {
  const user = await requireUser();

  const sale = await prisma.sale.findFirst({
    where: { id: saleId, restaurantId: user.restaurantId },
    include: { items: true },
  });
  if (!sale) return { ok: false, error: "Vente introuvable." };
  if (sale.status !== "COMPLETED") {
    return { ok: false, error: "Cette vente est déjà remboursée." };
  }

  await prisma.sale.update({
    where: { id: saleId },
    data: { status: "REFUNDED" },
  });

  if (sale.orderId) {
    await prisma.order
      .update({ where: { id: sale.orderId }, data: { status: "SERVED" } })
      .catch(() => {});
    await prisma.orderItem
      .updateMany({ where: { orderId: sale.orderId }, data: { status: "SERVED" } })
      .catch(() => {});
  } else {
    const linked = await prisma.menuItem.findMany({
      where: { restaurantId: user.restaurantId, stockItemId: { not: null } },
      select: { id: true, stockItemId: true, stockQuantity: true },
    });
    const stockByItem = new Map(linked.map((m) => [m.id, m]));
    for (const line of sale.items) {
      const menu = line.menuItemId ? stockByItem.get(line.menuItemId) : null;
      if (menu?.stockItemId) {
        await prisma.stockItem
          .update({
            where: { id: menu.stockItemId },
            data: { quantity: { increment: menu.stockQuantity * line.quantity } },
          })
          .catch(() => {});
      }
    }
  }

  refreshAll();
  return { ok: true };
}
