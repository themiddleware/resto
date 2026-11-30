import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { WebsiteBuilder } from "@/components/website/website-builder";

export const metadata = { title: "Mon site web" };

export default async function WebsitePage() {
  const user = await requireUser();

  const [dishes, categories] = await Promise.all([
    prisma.menuItem.findMany({
      where: { restaurantId: user.restaurantId, available: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 8,
      include: { category: true },
    }),
    prisma.category.findMany({ where: { restaurantId: user.restaurantId } }),
  ]);

  const categoryName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <WebsiteBuilder
      restaurant={{
        name: user.restaurant.name,
        slug: user.restaurant.slug,
        phone: user.restaurant.phone,
        address: user.restaurant.address,
        published: user.restaurant.published,
      }}
      initialSettings={getSiteSettings(user.restaurant.siteSettings)}
      dishes={dishes.map((d) => ({
        name: d.name,
        price: d.price,
        category: d.categoryId ? categoryName.get(d.categoryId) ?? null : null,
      }))}
    />
  );
}
