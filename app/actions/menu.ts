"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "./types";

function refresh() {
  revalidatePath("/dashboard/menu");
  revalidatePath("/dashboard");
}

export async function createCategory(input: { name: string; description?: string }): Promise<ActionResult> {
  const user = await requireUser();
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Le nom est requis." };
  const count = await prisma.category.count({ where: { restaurantId: user.restaurantId } });
  await prisma.category.create({
    data: {
      restaurantId: user.restaurantId,
      name,
      description: input.description?.trim() || null,
      sortOrder: count + 1,
    },
  });
  refresh();
  return { ok: true };
}

export async function updateCategory(input: { id: string; name: string; description?: string }): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.category.updateMany({
    where: { id: input.id, restaurantId: user.restaurantId },
    data: { name: input.name.trim(), description: input.description?.trim() || null },
  });
  refresh();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.category.deleteMany({ where: { id, restaurantId: user.restaurantId } });
  refresh();
  return { ok: true };
}

export async function createMenuItem(input: {
  name: string;
  description?: string;
  price: number;
  categoryId?: string | null;
  imageUrl?: string;
  featured?: boolean;
  tags?: string[];
  stockItemId?: string | null;
  stockQuantity?: number;
}): Promise<ActionResult> {
  const user = await requireUser();
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Le nom est requis." };
  if (input.price <= 0) return { ok: false, error: "Le prix doit être supérieur à 0." };

  const count = await prisma.menuItem.count({ where: { restaurantId: user.restaurantId } });
  await prisma.menuItem.create({
    data: {
      restaurantId: user.restaurantId,
      name,
      description: input.description?.trim() || null,
      price: input.price,
      categoryId: input.categoryId || null,
      imageUrl: input.imageUrl?.trim() || null,
      featured: input.featured ?? false,
      tags: input.tags?.length ? JSON.stringify(input.tags) : null,
      stockItemId: input.stockItemId || null,
      stockQuantity: input.stockQuantity ?? 1,
      sortOrder: count + 1,
    },
  });
  refresh();
  return { ok: true };
}

export async function updateMenuItem(input: {
  id: string;
  name: string;
  description?: string;
  price: number;
  categoryId?: string | null;
  imageUrl?: string;
  featured?: boolean;
  tags?: string[];
  stockItemId?: string | null;
  stockQuantity?: number;
}): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.menuItem.updateMany({
    where: { id: input.id, restaurantId: user.restaurantId },
    data: {
      name: input.name.trim(),
      description: input.description?.trim() || null,
      price: input.price,
      categoryId: input.categoryId || null,
      imageUrl: input.imageUrl?.trim() || null,
      featured: input.featured ?? false,
      tags: input.tags?.length ? JSON.stringify(input.tags) : null,
      stockItemId: input.stockItemId || null,
      stockQuantity: input.stockQuantity ?? 1,
    },
  });
  refresh();
  return { ok: true };
}

export async function toggleMenuItemAvailable(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const item = await prisma.menuItem.findFirst({
    where: { id, restaurantId: user.restaurantId },
  });
  if (!item) return { ok: false, error: "Article introuvable." };
  await prisma.menuItem.update({
    where: { id },
    data: { available: !item.available },
  });
  refresh();
  return { ok: true };
}

export async function deleteMenuItem(id: string): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.menuItem.deleteMany({ where: { id, restaurantId: user.restaurantId } });
  refresh();
  return { ok: true };
}
