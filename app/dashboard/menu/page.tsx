import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { parseJson } from "@/lib/utils";
import { MenuBoard, type MenuCategoryData, type MenuItemData, type StockOption } from "@/components/menu/menu-board";

export const metadata = { title: "Carte & Menus" };

export default async function MenuPage() {
  const user = await requireUser();
  const rid = user.restaurantId;

  const [categories, items, stock] = await Promise.all([
    prisma.category.findMany({
      where: { restaurantId: rid },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { menuItems: true } } },
    }),
    prisma.menuItem.findMany({
      where: { restaurantId: rid },
      orderBy: { sortOrder: "asc" },
      include: { category: true },
    }),
    prisma.stockItem.findMany({ where: { restaurantId: rid }, orderBy: { name: "asc" } }),
  ]);

  const categoryData: MenuCategoryData[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    count: c._count.menuItems,
  }));

  const itemData: MenuItemData[] = items.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description,
    price: m.price,
    imageUrl: m.imageUrl,
    available: m.available,
    featured: m.featured,
    tags: parseJson<string[]>(m.tags, []),
    categoryId: m.categoryId,
    categoryName: m.category?.name ?? null,
    stockItemId: m.stockItemId,
    stockQuantity: m.stockQuantity,
  }));

  const stockOptions: StockOption[] = stock.map((s) => ({ id: s.id, name: s.name, unit: s.unit }));

  return <MenuBoard categories={categoryData} items={itemData} stockOptions={stockOptions} />;
}
