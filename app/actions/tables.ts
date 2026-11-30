"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { generateCode } from "@/lib/utils";
import type { ActionResult, CodeResult } from "./types";

function refresh() {
  revalidatePath("/dashboard/tables");
  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard");
}

export async function createTable(input: { number: string; seats: number; location?: string }): Promise<ActionResult> {
  const user = await requireUser();
  const number = input.number.trim();
  if (!number) return { ok: false, error: "Le numéro est requis." };

  const existing = await prisma.diningTable.findFirst({
    where: { restaurantId: user.restaurantId, number },
  });
  if (existing) return { ok: false, error: "Cette table existe déjà." };

  await prisma.diningTable.create({
    data: {
      restaurantId: user.restaurantId,
      number,
      seats: Math.max(1, input.seats),
      location: input.location?.trim() || "Salle principale",
      code: generateCode(8),
      status: "FREE",
    },
  });
  refresh();
  return { ok: true };
}

export async function updateTable(input: {
  id: string;
  number: string;
  seats: number;
  location?: string;
  status?: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  const table = await prisma.diningTable.findFirst({
    where: { id: input.id, restaurantId: user.restaurantId },
  });
  if (!table) return { ok: false, error: "Table introuvable." };

  await prisma.diningTable.update({
    where: { id: input.id },
    data: {
      number: input.number.trim(),
      seats: Math.max(1, input.seats),
      location: input.location?.trim() || "Salle principale",
      ...(input.status ? { status: input.status } : {}),
    },
  });
  refresh();
  return { ok: true };
}

export async function setTableStatus(id: string, status: string): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.diningTable.updateMany({
    where: { id, restaurantId: user.restaurantId },
    data: { status },
  });
  refresh();
  return { ok: true };
}

export async function regenerateTableCode(id: string): Promise<CodeResult> {
  const user = await requireUser();
  await prisma.diningTable.updateMany({
    where: { id, restaurantId: user.restaurantId },
    data: { code: generateCode(8) },
  });
  refresh();
  return { ok: true, code: "" };
}

export async function deleteTable(id: string): Promise<ActionResult> {
  const user = await requireUser();
  await prisma.diningTable.deleteMany({ where: { id, restaurantId: user.restaurantId } });
  refresh();
  return { ok: true };
}
