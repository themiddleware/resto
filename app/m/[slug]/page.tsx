import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  MapPin,
  Phone,
  Clock3,
  ArrowRight,
  UtensilsCrossed,
  Facebook,
  Instagram,
  Star,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings, brandTriple } from "@/lib/site-settings";
import { formatPrice, parseJson } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { optimizeImage } from "@/lib/cloudinary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await prisma.restaurant.findUnique({ where: { slug } });
  if (!restaurant) return { title: "Restaurant introuvable" };
  return {
    title: restaurant.name,
    description: restaurant.description ?? `Découvrez ${restaurant.name} et sa carte en ligne.`,
  };
}

const emojiFor = (category: string | null) => {
  const c = (category ?? "").toLowerCase();
  if (c.includes("entr")) return "🥗";
  if (c.includes("plat")) return "🍛";
  if (c.includes("dessert")) return "🍰";
  if (c.includes("boisson")) return "🥤";
  return "🍽️";
};

export default async function PublicSitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const restaurant = await prisma.restaurant.findUnique({
    where: { slug },
    include: {
      categories: { orderBy: { sortOrder: "asc" } },
      menuItems: { where: { available: true }, orderBy: { sortOrder: "asc" } },
      tables: { orderBy: { number: "asc" }, take: 1 },
    },
  });

  if (!restaurant) notFound();

  const settings = getSiteSettings(restaurant.siteSettings);
  const brand = brandTriple(settings);
  const categoryName = new Map(restaurant.categories.map((c) => [c.id, c.name]));
  const featured = restaurant.menuItems.filter((m) => m.featured).slice(0, 3);
  const orderCode = restaurant.tables[0]?.code;

  if (!restaurant.published) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center" style={{ "--brand": brand } as React.CSSProperties}>
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: "rgb(var(--brand) / 0.09)", color: "rgb(var(--brand))" }}>
          <UtensilsCrossed size={30} />
        </div>
        <h1 className="text-3xl font-bold">{restaurant.name}</h1>
        <p className="mt-3 max-w-md text-ink-muted">Notre site est en cours de préparation. Revenez très bientôt !</p>
        <Link href="/" className="mt-8 text-sm font-medium text-accent">Propulsé par Restaurateur →</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink" style={{ "--brand": brand } as React.CSSProperties}>
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-onaccent font-bold" style={{ background: "rgb(var(--brand))" }}>
              {restaurant.name.charAt(0)}
            </div>
            <span className="text-lg font-bold tracking-tight">{restaurant.name}</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-ink-muted md:flex">
            <a href="#carte" className="transition hover:text-ink">La carte</a>
            {featured.length > 0 && <a href="#specialites" className="transition hover:text-ink">Spécialités</a>}
            <a href="#apropos" className="transition hover:text-ink">À propos</a>
            <a href="#contact" className="transition hover:text-ink">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {orderCode && (
            <Link
              href={`/menu/${orderCode}`}
              className="rounded-xl px-5 py-2.5 text-sm font-bold text-onaccent transition hover:brightness-110"
              style={{ background: "rgb(var(--brand))" }}
            >
              Commander
            </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-line"
        style={{
          background: settings.heroImage
            ? `linear-gradient(rgba(17,24,39,0.86), rgba(17,24,39,0.96)), url("${settings.heroImage}") center/cover`
            : `radial-gradient(ellipse at 50% -20%, rgb(var(--brand) / 0.13), transparent 60%), #14110E`,
        }}
      >
        <div className="pattern-grid absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-6xl px-5 py-24 text-center md:py-32">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em]" style={{ borderColor: "rgb(var(--brand) / 0.25)", color: "rgb(var(--brand))", background: "rgb(var(--brand) / 0.05)" }}>
            <Sparkles size={13} /> Bienvenue chez {restaurant.name}
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
            {settings.heroTitle}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[1rem] leading-relaxed text-ink-muted md:text-lg">
            {settings.heroSubtitle}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {orderCode && (
              <Link href={`/menu/${orderCode}`} className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold text-onaccent transition hover:brightness-110" style={{ background: "rgb(var(--brand))" }}>
                Découvrir la carte <ArrowRight size={16} />
              </Link>
            )}
            <a href="#apropos" className="btn-ghost !py-3.5">Notre histoire</a>
          </div>
        </div>
      </section>

      {/* Spécialités */}
      {featured.length > 0 && (
        <section id="specialites" className="mx-auto max-w-6xl px-5 py-20">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: "rgb(var(--brand))" }}>Les incontournables</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Nos spécialités</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {featured.map((m, i) => (
              <div key={m.id} className="group overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-1 hover:border-line-strong">
                <div className="relative flex h-48 items-center justify-center overflow-hidden" style={{ background: `linear-gradient(135deg, rgb(var(--brand) / 0.13), rgb(var(--surface)))` }}>
                  {m.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={optimizeImage(m.imageUrl, 900)} alt={m.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <span className="text-6xl drop-shadow-xl">{emojiFor(m.categoryId ? categoryName.get(m.categoryId) ?? null : null)}</span>
                  )}
                  <span className="absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold text-onaccent" style={{ background: "rgb(var(--brand))" }}>
                    <Star size={11} className="mr-1 inline" fill="currentColor" /> Vedette
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold">{m.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{m.description}</p>
                  <p className="mt-4 text-xl font-bold" style={{ color: "rgb(var(--brand))" }}>{formatPrice(m.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Carte complète */}
      {settings.showMenu && restaurant.menuItems.length > 0 && (
        <section id="carte" className="border-y border-line bg-surface/30 py-20">
          <div className="mx-auto max-w-5xl px-5">
            <div className="mb-12 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: "rgb(var(--brand))" }}>Notre carte</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Choisissez votre plaisir</h2>
            </div>
            <div className="space-y-12">
              {restaurant.categories.map((cat) => {
                const items = restaurant.menuItems.filter((m) => m.categoryId === cat.id);
                if (items.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <div className="mb-5 flex items-center gap-4">
                      <h3 className="text-xl font-bold tracking-tight">{cat.name}</h3>
                      <div className="h-px flex-1 bg-softstrong" />
                      <span className="text-xs text-ink-subtle">{items.length} article(s)</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {items.map((m) => (
                        <div key={m.id} className="flex gap-4 rounded-xl border border-line bg-canvas/40 p-4 transition hover:border-line-strong">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: `rgb(var(--brand) / 0.07)` }}>
                            {m.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={optimizeImage(m.imageUrl, 200)} alt="" className="h-full w-full rounded-xl object-cover" />
                            ) : emojiFor(cat.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <h4 className="font-semibold">{m.name}</h4>
                              <span className="shrink-0 font-bold" style={{ color: "rgb(var(--brand))" }}>{formatPrice(m.price)}</span>
                            </div>
                            {m.description && <p className="mt-1 text-xs leading-relaxed text-ink-muted">{m.description}</p>}
                            {parseJson<string[]>(m.tags, []).length > 0 && (
                              <div className="mt-2 flex gap-1.5">
                                {parseJson<string[]>(m.tags, []).map((t) => (
                                  <span key={t} className="badge bg-soft text-ink-subtle">{t}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* À propos */}
      <section id="apropos" className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: "rgb(var(--brand))" }}>Notre histoire</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{settings.aboutTitle}</h2>
          <p className="mt-6 leading-relaxed text-ink-muted">{settings.aboutText}</p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { n: "100%", l: "Produits frais" },
              { n: "✨", l: "Cuisine soignée" },
              { n: "❤️", l: "Service chaleureux" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-line bg-surface/50 p-4 text-center">
                <p className="text-xl font-bold" style={{ color: "rgb(var(--brand))" }}>{s.n}</p>
                <p className="mt-1 text-xs text-ink-muted">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-line" style={{ background: `linear-gradient(135deg, rgb(var(--brand) / 0.14), rgb(var(--surface)) 60%, rgb(var(--canvas)))` }}>
            <div className="flex h-full items-center justify-center text-8xl opacity-90">🍽️</div>
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl border border-line-strong bg-surface p-5 shadow-card">
            <p className="text-sm font-semibold">Une expérience mémorable</p>
            <p className="mt-1 text-xs text-ink-muted">À chaque visite, chaque assiette.</p>
          </div>
        </div>
      </section>

      {/* Galerie */}
      {settings.gallery.filter(Boolean).length > 0 && (
        <section className="border-t border-line py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="mb-8 text-center text-2xl font-bold">En images</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {settings.gallery.filter(Boolean).map((url, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={optimizeImage(url, 600)} alt={`Galerie ${i + 1}`} className="h-40 w-full rounded-xl object-cover" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="border-t border-line" style={{ background: `linear-gradient(180deg, rgb(var(--brand) / 0.05), transparent)` }}>
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: "rgb(var(--brand))" }}>Nous trouver</p>
            <h2 className="mt-3 text-3xl font-bold">Passez nous voir</h2>
            <div className="mt-6 space-y-4 text-sm">
              <p className="flex items-start gap-3"><MapPin size={18} className="mt-0.5 shrink-0" style={{ color: "rgb(var(--brand))" }} /> {restaurant.address || "Adresse non renseignée"}</p>
              <p className="flex items-center gap-3"><Phone size={18} className="shrink-0" style={{ color: "rgb(var(--brand))" }} /> {restaurant.phone || "Téléphone non renseigné"}</p>
              <p className="flex items-center gap-3"><Clock3 size={18} className="shrink-0" style={{ color: "rgb(var(--brand))" }} /> {settings.openingHours}</p>
            </div>
          </div>
          <div className="flex flex-col items-start justify-center rounded-2xl border border-line bg-surface/50 p-8">
            <h3 className="text-xl font-bold">Prêt à commander ?</h3>
            <p className="mt-2 text-sm text-ink-muted">Scannez le QR code sur votre table ou cliquez ci-dessous pour consulter la carte et passer commande.</p>
            {orderCode && (
              <Link href={`/menu/${orderCode}`} className="mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-onaccent transition hover:brightness-110" style={{ background: "rgb(var(--brand))" }}>
                Voir le menu <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-onaccent" style={{ background: "rgb(var(--brand))" }}>{restaurant.name.charAt(0)}</div>
            <span className="font-semibold">{restaurant.name}</span>
          </div>
          <div className="flex items-center gap-4">
            {settings.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer" className="text-ink-muted hover:text-ink"><Facebook size={17} /></a>}
            {settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer" className="text-ink-muted hover:text-ink"><Instagram size={17} /></a>}
            <span className="text-xs text-ink-subtle">© {new Date().getFullYear()} {restaurant.name}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
