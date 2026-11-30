"use server";

import { requireUser } from "@/lib/auth";
import { cloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";

export type UploadResult = {
  ok: boolean;
  url?: string;
  publicId?: string;
  error?: string;
};

const MAX_SIZE = 8 * 1024 * 1024; // 8 Mo
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  const user = await requireUser();

  if (!isCloudinaryConfigured) {
    return {
      ok: false,
      error: "Cloudinary n'est pas configuré. Ajoutez CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET dans .env.",
    };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Aucun fichier sélectionné." };
  }
  if (!ALLOWED.includes(file.type)) {
    return { ok: false, error: "Format non supporté. Utilisez JPG, PNG, WEBP ou GIF." };
  }
  if (file.size > MAX_SIZE) {
    return { ok: false, error: "L'image ne doit pas dépasser 8 Mo." };
  }

  try {
    const bytes = await file.arrayBuffer();
    const dataUri = `data:${file.type};base64,${Buffer.from(bytes).toString("base64")}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `restaurateur/${user.restaurantId}`,
      resource_type: "image",
      overwrite: false,
      transformation: [{ width: 1600, height: 1600, crop: "limit" }],
    });

    return { ok: true, url: result.secure_url, publicId: result.public_id };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return { ok: false, error: "L'upload a échoué. Vérifiez votre configuration Cloudinary." };
  }
}

export async function deleteImage(publicId: string): Promise<{ ok: boolean }> {
  const user = await requireUser();
  if (!isCloudinaryConfigured) return { ok: false };

  // Sécurité : on ne supprime que les images du dossier de ce restaurant.
  const prefix = `restaurateur/${user.restaurantId}/`;
  if (!publicId.startsWith(prefix)) return { ok: false };

  try {
    await cloudinary.uploader.destroy(publicId);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
