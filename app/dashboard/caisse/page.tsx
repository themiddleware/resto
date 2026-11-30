import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/utils";
import { PageHeader } from "@/components/ui";
import { CaisseTabs } from "@/components/caisse/tabs";
import { Caisse } from "@/components/caisse/caisse";
import type {
  PosOrder,
  PosProduct,
  PosRecentSale,
  PosSession,
} from "@/components/caisse/types";

export const metadata = { title: "Caisse" };

function timeLabel(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function CaissePage() {
  const user = await requireUser();
  const restaurantId = user.restaurantId;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [categories, menuItems, orders, session, recentSales, todayAgg] = await Promise.all([
    prisma.category.findMany({
      where: { restaurantId },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.menuItem.findMany({
      where: { restaurantId },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        available: true,
        categoryId: true,
      },
    }),
    prisma.order.findMany({
      where: {
        restaurantId,
        status: { notIn: ["PAID", "CANCELLED"] },
      },
      include: { table: true, items: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.cashSession.findFirst({
      where: { restaurantId, closedAt: null },
      orderBy: { openedAt: "desc" },
    }),
    prisma.sale.findMany({
      where: { restaurantId, createdAt: { gte: startOfToday } },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.sale.aggregate({
      where: {
        restaurantId,
        status: "COMPLETED",
        createdAt: { gte: startOfToday },
      },
      _sum: { total: true },
      _count: true,
    }),
  ]);

  const categoryName = new Map(categories.map((c) => [c.id, c.name]));

  const products: PosProduct[] = menuItems.map((m) => ({
    id: m.id,
    name: m.name,
    price: m.price,
    imageUrl: m.imageUrl,
    available: m.available,
    categoryName: m.categoryId ? categoryName.get(m.categoryId) ?? null : null,
  }));

  const payableOrders: PosOrder[] = orders.map((o) => ({
    id: o.id,
    label: o.table ? `Table ${o.table.number}` : (o.customerName ?? "Commande"),
    type: o.type,
    status: o.status,
    total: o.total,
    tableNumber: o.table?.number ?? null,
    customerName: o.customerName,
    createdLabel: formatDate(o.createdAt),
    items: o.items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
  }));

  const activeSession: PosSession | null = session
    ? {
        id: session.id,
        cashierName: session.cashierName,
        openingFloat: session.openingFloat,
        openedLabel: timeLabel(session.openedAt),
      }
    : null;

  const recent: PosRecentSale[] = recentSales.map((s) => ({
    id: s.id,
    receiptNumber: s.receiptNumber,
    total: s.total,
    paymentMethod: s.paymentMethod,
    customerName: s.customerName,
    itemsCount: s.items.reduce((sum, i) => sum + i.quantity, 0),
    timeLabel: timeLabel(s.createdAt),
  }));

  const sessionSalesTotal = session
    ? (await prisma.sale.aggregate({
        where: { restaurantId, sessionId: session.id, status: "COMPLETED" },
        _sum: { total: true },
      }))._sum.total ?? 0
    : 0;

  const todayTotal = todayAgg._sum.total ?? 0;
  const todayCount = todayAgg._count;

  return (
    <div>
      <PageHeader
        title="Caisse"
        description={`Point de vente de ${user.restaurant.name} — encaissez vos ventes et clôturez la journée.`}
        action={<CaisseTabs active="pos" />}
      />
      <Caisse
        products={products}
        categories={categories.map((c) => c.name)}
        orders={payableOrders}
        session={activeSession}
        recentSales={recent}
        todayTotal={todayTotal}
        sessionSalesTotal={sessionSalesTotal}
        cashierName={user.name}
        restaurantName={user.restaurant.name}
      />
      <p className="mt-4 text-center text-[11px] text-ink-subtle">
        Aujourd&apos;hui : {formatPrice(todayTotal)} encaissés sur {todayCount} vente
        {todayCount > 1 ? "s" : ""}
      </p>
    </div>
  );
}
