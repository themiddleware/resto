import { v2 as cloudinary } from "cloudinary";

const cloudName =
  process.env.CLOUDINARY_CLOUD_NAME ?? process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

/** Cloudinary est-il configuré via les variables d'environnement ? */
export const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export { cloudinary };

/**
 * Optimise une URL Cloudinary (format auto, qualité auto, largeur optionnelle).
 * Laisse intactes les URL externes pour ne pas casser les images déjà importées.
 */
export function optimizeImage(url: string | null | undefined, width?: number): string {
  if (!url) return "";

  const marker = "/upload/";
  const index = url.indexOf(marker);
  if (index === -1) return url;

  const tail = url.slice(index + marker.length);
  if (tail.startsWith("f_auto") || tail.startsWith("w_")) return url;

  const transforms = ["f_auto", "q_auto", ...(width ? [`w_${width}`] : [])].join(",");
  return `${url.slice(0, index + marker.length)}${transforms}/${tail}`;
}
