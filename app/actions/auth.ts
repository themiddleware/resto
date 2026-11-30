"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { generateCode, slugify } from "@/lib/utils";
import type { ActionState } from "./types";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Remplissez tous les champs." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Email ou mot de passe incorrect." };
  }
  if (!user.active) return { error: "Ce compte a été désactivé." };

  await createSession(user.id);
  redirect("/dashboard");
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const restaurantName = String(formData.get("restaurant") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !restaurantName || !email || !password) {
    return { error: "Remplissez tous les champs." };
  }
  if (password.length < 6) return { error: "Le mot de passe doit contenir au moins 6 caractères." };
  if (await prisma.user.findUnique({ where: { email } })) {
    return { error: "Un compte avec cet email existe déjà." };
  }

  let slug = slugify(restaurantName) || "restaurant";
  if (await prisma.restaurant.findUnique({ where: { slug } })) {
    slug = `${slug}-${generateCode(4).toLowerCase()}`;
  }

  const passwordHash = await hashPassword(password);

  const restaurant = await prisma.restaurant.create({
    data: {
      name: restaurantName,
      slug,
      email,
      published: true,
      users: {
        create: { name, email, passwordHash, role: "OWNER", avatarColor: "#B93C0B" },
      },
      tables: {
        create: Array.from({ length: 6 }, (_, i) => ({
          number: `T${String(i + 1).padStart(2, "0")}`,
          seats: 2,
          code: `${slugify(restaurantName).slice(0, 6).toUpperCase()}${String(i + 1).padStart(2, "0")}`,
          status: "FREE",
          location: "Salle principale",
        })),
      },
      categories: {
        create: [
          { name: "Entrées", sortOrder: 1 },
          { name: "Plats", sortOrder: 2 },
          { name: "Desserts", sortOrder: 3 },
          { name: "Boissons", sortOrder: 4 },
        ],
      },
    },
    include: { users: true },
  });

  await createSession(restaurant.users[0].id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
