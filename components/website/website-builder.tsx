"use client";

import { useState, useTransition } from "react";
import {
  Globe2,
  Palette,
  Type,
  Image as ImageIcon,
  Clock3,
  MapPin,
  Phone,
  Share2,
  Check,
  ExternalLink,
  Eye,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Plus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge, Card, CardBody, Field, PageHeader, Spinner } from "@/components/ui";
import type { SiteSettings } from "@/lib/site-settings";
import { THEME_ACCENT, brandTriple } from "@/lib/site-settings";
import { updateSiteSettings, togglePublished } from "@/app/actions/website";
import { ImageUpload } from "@/components/ui/image-upload";

export type BuilderRestaurant = {
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  published: boolean;
};

export type PreviewDish = { name: string; price: number; category: string | null };

const TABS = [
  { key: "hero", label: "Héro", icon: Type },
  { key: "content", label: "Contenu", icon: Sparkles },
  { key: "contact", label: "Contact", icon: Phone },
  { key: "publish", label: "Publication", icon: Globe2 },
] as const;

export function WebsiteBuilder({
  restaurant,
  initialSettings,
  dishes,
}: {
  restaurant: BuilderRestaurant;
  initialSettings: SiteSettings;
  dishes: PreviewDish[];
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [published, setPublished] = useState(restaurant.published);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("hero");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  function save() {
    setMessage(null);
    startTransition(async () => {
      const res = await updateSiteSettings(settings);
      setMessage(res.ok ? "Site mis à jour avec succès." : "Erreur lors de la mise à jour.");
      setTimeout(() => setMessage(null), 3000);
    });
  }

  function publish() {
    startTransition(async () => {
      const res = await togglePublished();
      if (res.ok) {
        setPublished(res.published ?? !published);
        setMessage(res.published ? "Votre site est maintenant en ligne 🎉" : "Site passé hors ligne.");
        setTimeout(() => setMessage(null), 3500);
      }
    });
  }

  return (
    <div>
      <PageHeader
        title="Mon site web"
        description="Personnalisez le site public de votre restaurant et publiez-le en un clic."
        action={
          <div className="flex flex-wrap gap-2">
            <a href={`/m/${restaurant.slug}`} target="_blank" className="btn-ghost">
              <ExternalLink size={16} /> Voir le site
            </a>
            <button className="btn-accent" onClick={save} disabled={pending}>
              {pending ? <Spinner size={16} /> : <Check size={16} />}
              {pending ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        }
      />

      {message && (
        <div className="mb-5 animate-fade-in rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">{message}</div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* Éditeur */}
        <Card className="overflow-hidden">
          <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition",
                  tab === t.key ? "bg-accent/10 text-accent" : "text-ink-muted hover:bg-soft hover:text-ink"
                )}
              >
                <t.icon size={15} /> {t.label}
              </button>
            ))}
          </div>

          <CardBody className="min-h-[480px]">
            {tab === "hero" && (
              <div className="space-y-5">
                <div>
                  <h3 className="section-title">Section d'accueil</h3>
                  <p className="mt-1 text-xs text-ink-muted">Le premier message que verront vos visiteurs.</p>
                </div>
                <Field label="Titre principal">
                  <input className="input" value={settings.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
                </Field>
                <Field label="Sous-titre">
                  <textarea className="input min-h-[80px] resize-y" value={settings.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} />
                </Field>
                <ImageUpload
                  value={settings.heroImage}
                  onChange={(url) => set("heroImage", url)}
                  label="Image de fond du héro"
                  hint="Laissez vide pour un dégradé élégant avec votre couleur d'accent."
                  aspect="h-40"
                />
                <div>
                  <span className="label">Couleur d'accent</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {[THEME_ACCENT, "#B93C0B", "#F08A4B", "#10B981", "#3B82F6", "#8B5CF6", "#EAB308", "#D4453F"].map((c) => (
                      <button
                        key={c}
                        onClick={() => set("themeColor", c)}
                        className={cn("h-9 w-9 rounded-xl border-2 transition", settings.themeColor === c ? "scale-110 border-line-strong" : "border-transparent")}
                        style={{ background: c === THEME_ACCENT ? "linear-gradient(135deg, #B93C0B 50%, #F08A4B 50%)" : c }}
                        title={c === THEME_ACCENT ? "Automatique (thème clair / sombre)" : c}
                      />
                    ))}
                    <input
                      type="color"
                      value={settings.themeColor === THEME_ACCENT ? "#B93C0B" : settings.themeColor}
                      onChange={(e) => set("themeColor", e.target.value)}
                      className="h-9 w-9 cursor-pointer rounded-lg border border-line-strong bg-transparent"
                      title="Couleur personnalisée"
                    />
                    <span className="ml-2 font-mono text-xs text-ink-subtle">
                      {settings.themeColor === THEME_ACCENT ? "Automatique (thème)" : settings.themeColor}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {tab === "content" && (
              <div className="space-y-5">
                <div>
                  <h3 className="section-title">Contenu de la page</h3>
                  <p className="mt-1 text-xs text-ink-muted">Présentez votre maison et vos horaires.</p>
                </div>
                <Field label="Titre de la section « À propos »">
                  <input className="input" value={settings.aboutTitle} onChange={(e) => set("aboutTitle", e.target.value)} />
                </Field>
                <Field label="Texte de présentation">
                  <textarea className="input min-h-[130px] resize-y" value={settings.aboutText} onChange={(e) => set("aboutText", e.target.value)} />
                </Field>
                <Field label="Horaires d'ouverture">
                  <div className="relative">
                    <Clock3 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
                    <input className="input !pl-9" value={settings.openingHours} onChange={(e) => set("openingHours", e.target.value)} />
                  </div>
                </Field>
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="label mb-0">Galerie photos</span>
                    <button
                      type="button"
                      className="flex items-center gap-1 text-xs font-medium text-accent"
                      onClick={() => set("gallery", [...settings.gallery, ""])}
                    >
                      <Plus size={13} /> Ajouter une photo
                    </button>
                  </div>
                  {settings.gallery.length === 0 && (
                    <p className="text-xs text-ink-subtle">Aucune photo. Ajoutez des images pour enrichir votre site.</p>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {settings.gallery.map((url, i) => (
                      <div key={i} className="relative rounded-xl border border-line bg-soft/40 p-2">
                        <ImageUpload
                          value={url}
                          onChange={(next) => {
                            const gallery = [...settings.gallery];
                            gallery[i] = next;
                            set("gallery", gallery);
                          }}
                          label={`Photo ${i + 1}`}
                          aspect="h-24"
                          compact
                        />
                        <button
                          type="button"
                          onClick={() => set("gallery", settings.gallery.filter((_, idx) => idx !== i))}
                          className="absolute right-3 top-2 rounded-lg p-1 text-ink-subtle transition hover:bg-danger/10 hover:text-danger"
                          title="Retirer cette photo"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "contact" && (
              <div className="space-y-5">
                <div>
                  <h3 className="section-title">Contact & réseaux</h3>
                  <p className="mt-1 text-xs text-ink-muted">Ces informations proviennent du profil de votre établissement.</p>
                </div>
                <div className="space-y-3 rounded-xl border border-line bg-soft/60 p-4 text-sm">
                  <p className="flex items-center gap-3"><Phone size={15} className="text-accent" /> {restaurant.phone || "Non renseigné"}</p>
                  <p className="flex items-center gap-3"><MapPin size={15} className="text-accent" /> {restaurant.address || "Non renseignée"}</p>
                  <p className="text-xs text-ink-subtle">Modifiez-les dans la page Paramètres.</p>
                </div>
                <Field label="Facebook (URL)">
                  <div className="relative">
                    <Share2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
                    <input className="input !pl-9" value={settings.facebook ?? ""} onChange={(e) => set("facebook", e.target.value)} placeholder="https://facebook.com/..." />
                  </div>
                </Field>
                <Field label="Instagram (URL)">
                  <div className="relative">
                    <Share2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
                    <input className="input !pl-9" value={settings.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} placeholder="https://instagram.com/..." />
                  </div>
                </Field>
                <div className="space-y-2">
                  <ToggleRow label="Afficher la carte" value={settings.showMenu} onChange={(v) => set("showMenu", v)} />
                  <ToggleRow label="Afficher le bloc contact" value={settings.showContact} onChange={(v) => set("showContact", v)} />
                </div>
              </div>
            )}

            {tab === "publish" && (
              <div className="space-y-5">
                <div>
                  <h3 className="section-title">Publication</h3>
                  <p className="mt-1 text-xs text-ink-muted">Votre site est accessible à l'adresse ci-dessous.</p>
                </div>
                <div className="rounded-xl border border-line bg-soft/60 p-5">
                  <div className="flex items-center gap-2 font-mono text-sm text-accent">
                    /m/{restaurant.slug}
                  </div>
                  <p className="mt-2 text-xs text-ink-muted">Partagez ce lien ou le QR code de vos tables pour que vos clients découvrent votre carte.</p>
                  <a href={`/m/${restaurant.slug}`} target="_blank" className="btn-ghost mt-4 !text-xs">
                    <ExternalLink size={14} /> Ouvrir dans un nouvel onglet
                  </a>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-line bg-soft/60 p-5">
                  <div>
                    <p className="font-semibold">Statut du site</p>
                    <p className="mt-1 text-xs text-ink-muted">Un site hors ligne affiche une page « bientôt disponible ».</p>
                  </div>
                  <Badge color={published ? "#10B981" : "#6B7280"} dot>{published ? "En ligne" : "Hors ligne"}</Badge>
                </div>
                <button className={cn("w-full", published ? "btn-ghost" : "btn-accent")} onClick={publish} disabled={pending}>
                  {pending ? <Spinner size={16} /> : <Globe2 size={16} />}
                  {published ? "Mettre hors ligne" : "Publier mon site"}
                </button>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Aperçu */}
        <div className="xl:sticky xl:top-24 xl:self-start">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-subtle">
            <Eye size={14} /> Aperçu en direct
          </div>
          <div className="overflow-hidden rounded-2xl border border-line-strong bg-canvas shadow-card" style={{ "--brand": brandTriple(settings) } as React.CSSProperties}>
            <div className="flex items-center justify-between border-b border-line bg-surface/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-accent/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-success/70" />
              </div>
              <span className="font-mono text-[10px] text-ink-subtle">restaurateur.app/m/{restaurant.slug}</span>
            </div>

            <div className="max-h-[620px] overflow-y-auto">
              {/* Mini hero */}
              <div
                className="relative px-6 py-10 text-center"
                style={{
                  background: settings.heroImage
                    ? `linear-gradient(rgba(17,24,39,0.82), rgba(17,24,39,0.92)), url("${settings.heroImage}") center/cover`
                    : `radial-gradient(circle at 50% 0%, rgb(var(--brand) / 0.14), transparent 65%), #14110E`,
                }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em]" style={{ color: "rgb(var(--brand))" }}>
                  {restaurant.name}
                </p>
                <h4 className="mx-auto mt-3 max-w-[300px] text-xl font-bold leading-tight text-white">{settings.heroTitle}</h4>
                <p className="mx-auto mt-2 max-w-[280px] text-[11px] leading-relaxed text-white/60">{settings.heroSubtitle}</p>
                <span className="mt-4 inline-block rounded-full px-4 py-1.5 text-[10px] font-bold text-onaccent" style={{ background: "rgb(var(--brand))" }}>
                  Voir la carte
                </span>
              </div>

              {/* Mini menu */}
              {settings.showMenu && dishes.length > 0 && (
                <div className="px-5 py-6">
                  <p className="text-center text-[10px] font-semibold uppercase tracking-[0.25em]" style={{ color: "rgb(var(--brand))" }}>À la carte</p>
                  <h5 className="mt-1 text-center text-[1rem] font-bold">Nos spécialités</h5>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {dishes.slice(0, 4).map((d, i) => (
                      <div key={i} className="rounded-lg border border-line bg-surface/60 p-2.5">
                        <div className="mb-2 flex h-10 items-center justify-center rounded text-lg" style={{ background: "rgb(var(--brand) / 0.07)" }}>🍽️</div>
                        <p className="truncate text-[10px] font-medium">{d.name}</p>
                        <p className="mt-0.5 text-[10px] font-bold" style={{ color: "rgb(var(--brand))" }}>{d.price.toLocaleString("fr-FR")} F</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mini à propos */}
              <div className="border-t border-line px-5 py-5">
                <p className="text-sm font-bold">{settings.aboutTitle}</p>
                <p className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed text-ink-muted">{settings.aboutText}</p>
              </div>

              {settings.showContact && (
                <div className="border-t border-line px-5 py-4 text-[10px] text-ink-subtle">
                  <p>🕐 {settings.openingHours}</p>
                  <p className="mt-1">📍 {restaurant.address || "Adresse"}</p>
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-ink-subtle">
            L'aperçu se met à jour en temps réel. Cliquez sur « Enregistrer » pour publier vos modifications.
          </p>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between rounded-xl border border-line bg-soft/60 p-3 text-sm"
    >
      <span>{label}</span>
      {value ? <ToggleRight size={22} className="text-accent" /> : <ToggleLeft size={22} className="text-ink-subtle" />}
    </button>
  );
}
