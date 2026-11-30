import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteSettings, brandTriple } from "@/lib/site-settings";
import { parseJson } from "@/lib/utils";
import { optimizeImage } from "@/lib/cloudinary";
import { MenuExperience, type QRCategory, type QRItem } from "@/components/qr/menu-experience";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const table = await prisma.diningTable.findUnique({
    where: { code },
    include: { restaurant: true },
  });
  if (!table) return { title: "Menu introuvable" };
  return { title: `Carte — ${table.restaurant.name}` };
}

export default async function QRMenuPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const table = await prisma.diningTable.findUnique({
    where: { code },
    include: {
      restaurant: {
        include: {
          categories: { orderBy: { sortOrder: "asc" } },
          menuItems: { where: { available: true }, orderBy: { sortOrder: "asc" } },
        },
      },
    },
  });

  if (!table) notFound();

  const settings = getSiteSettings(table.restaurant.siteSettings);

  const categories: QRCategory[] = table.restaurant.categories.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
  }));

  const items: QRItem[] = table.restaurant.menuItems.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description,
    price: m.price,
    imageUrl: optimizeImage(m.imageUrl, 500),
    categoryId: m.categoryId,
    tags: parseJson<string[]>(m.tags, []),
    featured: m.featured,
  }));

  return (
    <MenuExperience
      restaurant={table.restaurant.name}
      table={table.number}
      code={table.code}
      brand={brandTriple(settings)}
      categories={categories}
      items={items}
      openingHours={settings.openingHours}
      address={table.restaurant.address}
    />
  );
}
