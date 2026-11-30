"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "./types";

function refresh() {
  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard");
}

export async function createStockItem(input: {
  name: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  cost: number;
}): Promise<ActionResult> {
  const user = await requireUser();
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Le nom est requis." };
  await prisma.stockItem.create({
    data: {
      restaurantId: user.restaurantId,
      name,
      quantity: input.quantity,
      unit: input.unit || "pcs",
      minQuantity: input.minQuantity,
      cost: input.cost,
    },
  });
  refresh();
  return { ok: true };
}

export async function updateStockItem(input: {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  cost: number;
}): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.stockItem.updateMany({
    where: { id: input.id, restaurantId: user.restaurantId },
    data: {
      name: input.name.trim(),
      quantity: input.quantity,
      unit: input.unit || "pcs",
      minQuantity: input.minQuantity,
      cost: input.cost,
    },
  });
  refresh();
  return { ok: true };
}

export async function adjustStock(id: string, delta: number): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.stockItem.updateMany({
    where: { id, restaurantId: user.restaurantId },
    data: { quantity: { increment: delta } },
  });
  refresh();
  return { ok: true };
}

export async function deleteStockItem(id: string): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.stockItem.deleteMany({ where: { id, restaurantId: user.restaurantId } });
  refresh();
  return { ok: true };
}
