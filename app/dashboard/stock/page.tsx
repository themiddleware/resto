import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { StockBoard, type StockRow } from "@/components/stock/stock-board";

export const metadata = { title: "Stock" };

export default async function StockPage() {
  const user = await requireUser();

  const [items, linked] = await Promise.all([
    prisma.stockItem.findMany({
      where: { restaurantId: user.restaurantId },
      orderBy: { name: "asc" },
    }),
    prisma.menuItem.groupBy({
      by: ["stockItemId"],
      where: { restaurantId: user.restaurantId, stockItemId: { not: null } },
      _count: { _all: true },
    }),
  ]);

  const counts = new Map(linked.map((l) => [l.stockItemId, l._count._all]));

  const rows: StockRow[] = items.map((s) => ({
    id: s.id,
    name: s.name,
    quantity: s.quantity,
    unit: s.unit,
    minQuantity: s.minQuantity,
    cost: s.cost,
    linkedItems: counts.get(s.id) ?? 0,
  }));

  return <StockBoard rows={rows} />;
}
