"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser, hashPassword } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import type { ActionResult } from "./types";

function refresh() {
  revalidatePath("/dashboard/staff");
  revalidatePath("/dashboard");
}

export async function createStaff(input: {
  name: string;
  email: string;
  password: string;
  role: string;
  avatarColor?: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  if (!name || !email || input.password.length < 6) {
    return { ok: false, error: "Vérifiez le nom, l'email et le mot de passe (6 caractères min)." };
  }
  if (!ROLES[input.role as keyof typeof ROLES]) return { ok: false, error: "Rôle invalide." };
  if (await prisma.user.findUnique({ where: { email } })) {
    return { ok: false, error: "Cet email est déjà utilisé." };
  }

  await prisma.user.create({
    data: {
      restaurantId: user.restaurantId,
      name,
      email,
      passwordHash: await hashPassword(input.password),
      role: input.role,
      avatarColor: input.avatarColor ?? "#3B82F6",
    },
  });
  refresh();
  return { ok: true };
}

export async function updateStaff(input: {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor?: string;
  password?: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  const target = await prisma.user.findFirst({
    where: { id: input.id, restaurantId: user.restaurantId },
  });
  if (!target) return { ok: false, error: "Membre introuvable." };

  const email = input.email.trim().toLowerCase();
  const duplicate = await prisma.user.findFirst({ where: { email, id: { not: input.id } } });
  if (duplicate) return { ok: false, error: "Cet email est déjà utilisé." };

  const data: Record<string, unknown> = {
    name: input.name.trim(),
    email,
    role: input.role,
    avatarColor: input.avatarColor ?? target.avatarColor,
  };
  if (input.password && input.password.length >= 6) {
    data.passwordHash = await bcrypt.hash(input.password, 10);
  }

  await prisma.user.update({ where: { id: input.id }, data });
  refresh();
  return { ok: true };
}

export async function toggleStaffActive(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const target = await prisma.user.findFirst({
    where: { id, restaurantId: user.restaurantId },
  });
  if (!target) return { ok: false, error: "Membre introuvable." };
  if (target.id === user.id) return { ok: false, error: "Vous ne pouvez pas désactiver votre propre compte." };
  await prisma.user.update({ where: { id }, data: { active: !target.active } });
  refresh();
  return { ok: true };
}

export async function deleteStaff(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const target = await prisma.user.findFirst({
    where: { id, restaurantId: user.restaurantId },
  });
  if (!target) return { ok: false, error: "Membre introuvable." };
  if (target.id === user.id) return { ok: false, error: "Vous ne pouvez pas supprimer votre propre compte." };
  await prisma.user.delete({ where: { id } });
  refresh();
  return { ok: true };
}
