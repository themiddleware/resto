import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { OrdersBoard, type BoardMenuItem, type BoardOrder, type BoardTable } from "@/components/orders/orders-board";

export const metadata = { title: "Commandes" };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const user = await requireUser();
  const { new: newParam } = await searchParams;

  const [orders, tables, categories, menuItems] = await Promise.all([
    prisma.order.findMany({
      where: { restaurantId: user.restaurantId },
      include: { table: true, server: true, items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.diningTable.findMany({
      where: { restaurantId: user.restaurantId },
      orderBy: { number: "asc" },
    }),
    prisma.category.findMany({ where: { restaurantId: user.restaurantId } }),
    prisma.menuItem.findMany({
      where: { restaurantId: user.restaurantId },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const categoryName = new Map(categories.map((c) => [c.id, c.name]));

  const boardOrders: BoardOrder[] = orders.map((o) => ({
    id: o.id,
    status: o.status,
    type: o.type,
    total: o.total,
    customerName: o.customerName,
    notes: o.notes,
    createdLabel: formatDate(o.createdAt),
    tableNumber: o.table?.number ?? null,
    tableId: o.tableId,
    serverName: o.server?.name ?? null,
    items: o.items.map((i) => ({
      id: i.id,
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      notes: i.notes,
      status: i.status,
    })),
  }));

  const boardTables: BoardTable[] = tables.map((t) => ({
    id: t.id,
    number: t.number,
    seats: t.seats,
    status: t.status,
    location: t.location,
  }));

  const boardMenu: BoardMenuItem[] = menuItems.map((m) => ({
    id: m.id,
    name: m.name,
    price: m.price,
    categoryName: m.categoryId ? categoryName.get(m.categoryId) ?? null : null,
    available: m.available,
  }));

  return (
    <OrdersBoard
      orders={boardOrders}
      tables={boardTables}
      menuItems={boardMenu}
      autoOpen={newParam === "1"}
    />
  );
}
