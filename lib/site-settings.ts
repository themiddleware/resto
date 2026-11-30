export type SiteSettings = {
  themeColor: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutTitle: string;
  aboutText: string;
  openingHours: string;
  gallery: string[];
  showMenu: boolean;
  showContact: boolean;
  facebook?: string;
  instagram?: string;
};

/** Valeur spéciale : l'accent suit le thème clair / sombre de l'application. */
export const THEME_ACCENT = "theme";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  themeColor: THEME_ACCENT,
  heroTitle: "Le goût du moment, servi avec élégance.",
  heroSubtitle: "Une cuisine généreuse, des produits frais et une expérience pensée pour vous.",
  heroImage: "",
  aboutTitle: "Notre maison",
  aboutText:
    "Bienvenue chez nous. Nous cuisinons chaque jour avec des produits frais et une passion intacte pour la gastronomie.",
  openingHours: "Lun – Dim · 11h30 – 23h00",
  gallery: [],
  showMenu: true,
  showContact: true,
};

export function getSiteSettings(raw: string | null | undefined): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  try {
    return { ...DEFAULT_SITE_SETTINGS, ...(JSON.parse(raw) as Partial<SiteSettings>) };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

/**
 * Retourne l'accent sous forme de triplet RGB (utilisable dans `rgb(var(--brand) / alpha)`).
 * `"theme"` suit automatiquement la palette claire / sombre.
 */
export function brandTriple(settings: SiteSettings): string {
  const value = settings.themeColor;
  if (!value || value === THEME_ACCENT) return "var(--accent)";

  const hex = value.replace("#", "");
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    return hex.split("").map((c) => parseInt(c + c, 16)).join(" ");
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
  }
  return "var(--accent)";
}

export function brandStyle(settings: SiteSettings): React.CSSProperties {
  return { "--brand": brandTriple(settings) } as React.CSSProperties;
}
