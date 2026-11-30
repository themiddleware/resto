"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { SiteSettings } from "@/lib/site-settings";
import type { ActionResult, PublishResult } from "./types";

export async function updateSiteSettings(settings: SiteSettings): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.restaurant.update({
    where: { id: user.restaurantId },
    data: { siteSettings: JSON.stringify(settings) },
  });
  revalidatePath("/dashboard/website");
  revalidatePath(`/m/${user.restaurant.slug}`);
  return { ok: true };
}

export async function togglePublished(): Promise<PublishResult> {
  const user = await requireUser();
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: user.restaurantId },
  });
  if (!restaurant) return { ok: false, error: "Restaurant introuvable." };
  await prisma.restaurant.update({
    where: { id: user.restaurantId },
    data: { published: !restaurant.published },
  });
  revalidatePath("/dashboard/website");
  revalidatePath(`/m/${user.restaurant.slug}`);
  return { ok: true, published: !restaurant.published };
}

export async function updateRestaurantProfile(input: {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  description?: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.restaurant.update({
    where: { id: user.restaurantId },
    data: {
      name: input.name.trim(),
      email: input.email?.trim() || null,
      phone: input.phone?.trim() || null,
      address: input.address?.trim() || null,
      description: input.description?.trim() || null,
    },
  });
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/website");
  revalidatePath(`/m/${user.restaurant.slug}`);
  return { ok: true };
}
