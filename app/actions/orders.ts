"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { ActionResult, OrderResult } from "./types";

type OrderItemInput = { menuItemId: string; quantity: number; notes?: string };

async function buildOrder(
  restaurantId: string,
  input: {
    tableId?: string | null;
    serverId?: string | null;
    type: string;
    customerName?: string;
    notes?: string;
    items: OrderItemInput[];
  }
) {
  const cleanItems = input.items.filter((i) => i.quantity > 0 && i.menuItemId);
  if (cleanItems.length === 0) throw new Error("Aucun article dans la commande.");

  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: cleanItems.map((i) => i.menuItemId) }, restaurantId },
  });
  if (menuItems.length !== cleanItems.length) throw new Error("Un article n'est plus disponible.");

  const byId = new Map(menuItems.map((m) => [m.id, m]));
  const total = cleanItems.reduce(
    (sum, i) => sum + (byId.get(i.menuItemId)?.price ?? 0) * i.quantity,
    0
  );

  const order = await prisma.order.create({
    data: {
      restaurantId,
      tableId: input.tableId || null,
      serverId: input.serverId || null,
      type: input.type,
      customerName: input.customerName || null,
      notes: input.notes || null,
      total,
      items: {
        create: cleanItems.map((i) => {
          const m = byId.get(i.menuItemId)!;
          return {
            menuItemId: m.id,
            name: m.name,
            quantity: i.quantity,
            unitPrice: m.price,
            notes: i.notes || null,
          };
        }),
      },
    },
  });

  // Déduction automatique du stock lié
  for (const i of cleanItems) {
    const m = byId.get(i.menuItemId)!;
    if (m.stockItemId) {
      await prisma.stockItem
        .update({
          where: { id: m.stockItemId },
          data: { quantity: { decrement: m.stockQuantity * i.quantity } },
        })
        .catch(() => {});
    }
  }

  if (input.tableId) {
    await prisma.diningTable.update({
      where: { id: input.tableId },
      data: { status: "OCCUPIED" },
    }).catch(() => {});
  }

  return order;
}

export async function createOrder(input: Parameters<typeof buildOrder>[1]): Promise<OrderResult> {
  const user = await requireUser();
  try {
    const order = await buildOrder(user.restaurantId, {
      ...input,
      serverId: input.serverId ?? user.id,
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard/stock");
    return { ok: true, orderId: order.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erreur lors de la création." };
  }
}

export async function createCustomerOrder(input: {
  code: string;
  customerName?: string;
  notes?: string;
  items: OrderItemInput[];
}): Promise<OrderResult> {
  const table = await prisma.diningTable.findUnique({ where: { code: input.code } });
  if (!table) return { ok: false, error: "Table introuvable." };

  try {
    const order = await buildOrder(table.restaurantId, {
      tableId: table.id,
      type: "DINE_IN",
      customerName: input.customerName || `Table ${table.number}`,
      notes: input.notes,
      items: input.items,
    });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard/stock");
    return { ok: true, orderId: order.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erreur lors de la commande." };
  }
}

export async function updateOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  const user = await requireUser();
  const order = await prisma.order.findFirst({
    where: { id: orderId, restaurantId: user.restaurantId },
  });
  if (!order) return { ok: false, error: "Commande introuvable." };

  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  await prisma.orderItem.updateMany({ where: { orderId }, data: { status } });

  if (status === "PAID" && order.tableId) {
    const openOrders = await prisma.order.count({
      where: { tableId: order.tableId, status: { notIn: ["PAID", "CANCELLED"] } },
    });
    if (openOrders === 0) {
      await prisma.diningTable.update({
        where: { id: order.tableId },
        data: { status: "FREE" },
      }).catch(() => {});
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard/tables");
  return { ok: true };
}

export async function cancelOrder(orderId: string): Promise<ActionResult> {
  return updateOrderStatus(orderId, "CANCELLED");
}

export async function updateOrderItemStatus(itemId: string, status: string): Promise<ActionResult> {
  const user = await requireUser();
  const item = await prisma.orderItem.findFirst({
    where: { id: itemId, order: { restaurantId: user.restaurantId } },
  });
  if (!item) return { ok: false, error: "Article introuvable." };
  await prisma.orderItem.update({ where: { id: itemId }, data: { status } });
  revalidatePath("/dashboard/orders");
  return { ok: true };
}
