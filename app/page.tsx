import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowRight,
  Check,
  Sparkles,
  UtensilsCrossed,
  QrCode,
  ReceiptText,
  UsersRound,
  Boxes,
  Globe2,
  ShieldCheck,
  TrendingUp,
  Clock3,
  Star,
  Smartphone,
  ChevronRight,
  Play,
  Layers3,
  Zap,
  HeartHandshake,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata = {
  title: "Restaurateur — La suite complète pour votre restaurant",
  description:
    "Commandes, tables & QR codes, carte digitale, personnel, stocks et site web premium : gérez tout votre restaurant depuis une seule application.",
};

const FEATURES = [
  {
    icon: ReceiptText,
    title: "Commandes en temps réel",
    text: "Créez une commande en quelques secondes, suivez-la de la cuisine jusqu'à l'encaissement.",
    tone: "from-accent/20",
  },
  {
    icon: QrCode,
    title: "Menus QR par table",
    text: "Un QR code unique par table. Vos clients scannent, composent leur panier et commandent seuls.",
    tone: "from-info/20",
  },
  {
    icon: UtensilsCrossed,
    title: "Carte & menus digitaux",
    text: "Catégories, photos, prix, tags et plats en vedette. Modifiez votre carte en direct.",
    tone: "from-success/20",
  },
  {
    icon: UsersRound,
    title: "Personnel & rôles",
    text: "Propriétaire, gérant, cuisinier, serveur, caissier : chacun a les bons accès.",
    tone: "from-[#8B5CF6]/20",
  },
  {
    icon: Boxes,
    title: "Stock intelligent",
    text: "Seuils d'alerte et décrémentation automatique à chaque plat vendu. Plus de rupture surprise.",
    tone: "from-[#D4453F]/20",
  },
  {
    icon: Globe2,
    title: "Votre site web premium",
    text: "Un éditeur avec aperçu en direct, publié en un clic sur votre propre adresse.",
    tone: "from-[#B4793A]/20",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Créez votre espace",
    text: "Quelques secondes suffisent. Vos tables et les catégories de votre carte sont générées automatiquement.",
    icon: Zap,
  },
  {
    n: "02",
    title: "Remplissez votre carte",
    text: "Ajoutez vos plats, vos photos et vos prix. Chaque article reçoit un QR code prêt à imprimer.",
    icon: Layers3,
  },
  {
    n: "03",
    title: "Servez & encaissez",
    text: "Les commandes arrivent en cuisine, le stock se met à jour, votre équipe travaille en synchronie.",
    icon: HeartHandshake,
  },
];

export default async function LandingPage() {
  const demoQr = await QRCode.toDataURL("https://restaurateur.app/menu/CEDRE01", {
    margin: 1,
    width: 180,
    color: { dark: "#14110E", light: "#FFFFFF" },
  });

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-onaccent shadow-sm">
              <UtensilsCrossed size={21} />
            </div>
            <div>
              <span className="block font-display text-lg font-bold leading-tight tracking-tight">Restaurateur</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Suite complète</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-muted lg:flex">
            <a href="#fonctionnalites" className="transition hover:text-ink">Fonctionnalités</a>
            <a href="#comment" className="transition hover:text-ink">Comment ça marche</a>
            <a href="#demo" className="transition hover:text-ink">Démo</a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="btn-ghost hidden !px-4 sm:inline-flex">
              Se connecter
            </Link>
            <Link href="/register" className="btn-accent !px-4">
              Commencer <ArrowRight size={15} className="hidden sm:block" />
            </Link>
          </div>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="glow-orb pointer-events-none absolute -right-40 -top-40 h-[620px] w-[620px]" />
        <div className="glow-orb pointer-events-none absolute -left-52 top-1/3 h-[420px] w-[420px]" />
        <div className="pattern-grid pointer-events-none absolute inset-0 opacity-50" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent">
              <Sparkles size={14} /> La gestion de restaurant, repensée
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[64px]">
              Tout votre restaurant,{" "}
              <span className="text-accent">au même endroit.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Commandes par table, carte avec QR codes, personnel, stocks et votre propre site web
              premium. Une seule application pour faire tourner votre établissement — et lui donner
              de l'élégance.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/register" className="btn-accent !px-7 !py-3.5">
                Créer mon restaurant <ArrowRight size={17} />
              </Link>
              <Link href="/m/le-cedre" target="_blank" className="btn-ghost !px-6 !py-3.5">
                <Play size={16} /> Voir la démo
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-muted">
              {[
                { icon: Check, text: "Aucune carte bancaire" },
                { icon: ShieldCheck, text: "Données isolées par restaurant" },
                { icon: Star, text: "Design premium inclus" },
              ].map((item) => (
                <span key={item.text} className="flex items-center gap-2">
                  <item.icon size={16} className="text-accent" /> {item.text}
                </span>
              ))}
            </div>

            <div className="mt-12 flex items-center gap-5 border-t border-line pt-7">
              {[
                { value: "8", label: "modules intégrés" },
                { value: "1", label: "seule application" },
                { value: "24/7", label: "accessible partout" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-display text-2xl font-bold text-ink">{s.value}</p>
                  <p className="text-xs text-ink-subtle">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Maquette dashboard */}
          <div className="relative mx-auto w-full max-w-[620px]">
            <div className="absolute -inset-8 rounded-[3rem] bg-accent/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-canvas shadow-2xl">
              <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
                <div className="mx-auto rounded-md border border-line bg-canvas px-4 py-1 font-mono text-[10px] text-ink-subtle">
                  restaurateur.app/dashboard
                </div>
              </div>

              <div className="flex">
                <div className="hidden w-32 shrink-0 border-r border-line bg-surface/60 p-3 sm:block">
                  <div className="mb-5 flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-accent" />
                    <div className="h-2 w-14 rounded bg-ink/25" />
                  </div>
                  {["Vue d'ensemble", "Commandes", "Tables & QR", "Carte", "Personnel", "Stock"].map((label, i) => (
                    <div
                      key={label}
                      className={`mb-1.5 flex items-center gap-2 rounded-lg px-2 py-2 text-[9px] font-medium ${i === 0 ? "bg-accent/10 text-accent" : "text-ink-subtle"}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-sm ${i === 0 ? "bg-accent" : "bg-ink-subtle/60"}`} />
                      {label}
                    </div>
                  ))}
                </div>

                <div className="min-w-0 flex-1 p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <div className="h-3 w-32 rounded bg-ink/80" />
                      <div className="mt-1.5 h-2 w-44 rounded bg-ink-subtle/40" />
                    </div>
                    <div className="h-7 w-20 rounded-lg bg-accent" />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {[
                      { label: "CA du jour", value: "184 500 F", icon: TrendingUp },
                      { label: "En cours", value: "6", icon: ReceiptText },
                      { label: "Tables", value: "8/12", icon: QrCode },
                      { label: "Alertes", value: "2", icon: Boxes },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-line bg-surface p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[8px] text-ink-subtle">{s.label}</span>
                          <s.icon size={11} className="text-accent" />
                        </div>
                        <p className="text-[13px] font-bold text-ink">{s.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
                    <div className="rounded-xl border border-line bg-surface p-3">
                      <p className="mb-3 text-[10px] font-bold">Commandes récentes</p>
                      {[
                        { t: "T04", n: "Yassa Poulet ×2", s: "En préparation", c: "#3E7BD6" },
                        { t: "T07", n: "Thieboudienne", s: "Prête", c: "#12A37A" },
                        { t: "T02", n: "Salade Cèdre", s: "En attente", c: "#B4793A" },
                      ].map((o) => (
                        <div key={o.t} className="mb-2 flex items-center gap-2 last:mb-0">
                          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/10 text-[8px] font-bold text-accent">{o.t}</div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[9px] font-medium">{o.n}</p>
                            <p className="text-[8px]" style={{ color: o.c }}>{o.s}</p>
                          </div>
                          <div className="h-1.5 w-8 rounded-full bg-line" />
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-line bg-surface p-3 text-center">
                      <p className="mb-2 text-[10px] font-bold">Table T01</p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={demoQr} alt="QR code de démonstration" className="mx-auto h-16 w-16 rounded-md bg-white p-1" />
                      <p className="mt-2 text-[8px] text-ink-subtle"> Scanner = commander</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cartes flottantes */}
            <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-xl border border-line-strong bg-surface px-4 py-3 shadow-xl sm:-left-10">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success/15 text-success">
                <Check size={17} />
              </div>
              <div>
                <p className="text-[11px] font-bold">Commande envoyée</p>
                <p className="text-[9px] text-ink-subtle">Table T07 · Cuisine notifiée</p>
              </div>
            </div>

            <div className="absolute -right-3 top-20 hidden items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 py-2 shadow-xl sm:flex">
              <Clock3 size={14} className="text-accent" />
              <span className="text-[10px] font-semibold">Temps réel</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BANDE DE CONFIANCE ================= */}
      <section className="border-b border-line bg-surface/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 py-7 text-xs font-medium text-ink-muted lg:px-8">
          <span className="flex items-center gap-2"><UtensilsCrossed size={16} className="text-accent" /> Pensé pour la restauration</span>
          <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-accent" /> Multi-restaurant sécurisé</span>
          <span className="flex items-center gap-2"><Smartphone size={16} className="text-accent" /> Mobile-first pour vos clients</span>
          <span className="flex items-center gap-2"><Zap size={16} className="text-accent" /> Prêt en quelques minutes</span>
        </div>
      </section>

      {/* ================= FONCTIONNALITÉS ================= */}
      <section id="fonctionnalites" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Tout ce qu'il faut</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
            Un seul outil, toute votre activité.
          </h2>
          <p className="mt-4 text-ink-muted">
            Fini les carnets, les fichiers Excel et les applications éparpillées. Chaque module
            communique avec les autres pour vous faire gagner du temps.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-lg"
            >
              <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${f.tone} to-transparent blur-2xl opacity-0 transition group-hover:opacity-100`} />
              <div className="relative mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-onaccent">
                <f.icon size={22} />
              </div>
              <h3 className="relative font-display text-lg font-bold">{f.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-muted">{f.text}</p>
              <div className="relative mt-5 flex items-center gap-1 text-xs font-semibold text-accent">
                En savoir plus <ChevronRight size={14} className="transition group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= DÉMO QR + SITE ================= */}
      <section id="demo" className="border-y border-line bg-surface/40 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-2 lg:px-8">
          {/* Maquette téléphone */}
          <div className="relative order-2 mx-auto lg:order-1">
            <div className="absolute -inset-10 rounded-full bg-accent/10 blur-3xl" />
            <div className="relative mx-auto w-[290px] rounded-[2.5rem] border-[9px] border-surface bg-canvas shadow-2xl">
              <div className="absolute left-1/2 top-2 h-4 w-20 -translate-x-1/2 rounded-full bg-surface" />
              <div className="overflow-hidden rounded-[1.8rem] pt-9">
                <div className="px-5 text-center" style={{ background: "radial-gradient(ellipse at 50% 0%, rgb(var(--accent) / 0.14), transparent 70%)" }}>
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-accent font-display text-sm font-bold text-onaccent">L</div>
                  <p className="mt-2 text-[9px] font-bold uppercase tracking-widest text-accent">Le Cèdre</p>
                  <p className="mt-1.5 font-display text-base font-bold">Que désirez-vous ?</p>
                  <p className="mt-1 text-[9px] text-ink-muted">Table T01 · Carte digitale</p>
                </div>
                <div className="px-4 py-4">
                  <div className="mb-3 flex gap-1.5">
                    {["Tout", "Plats", "Boissons"].map((c, i) => (
                      <span key={c} className={`rounded-full px-3 py-1 text-[9px] font-semibold ${i === 0 ? "bg-accent text-onaccent" : "bg-soft text-ink-muted"}`}>{c}</span>
                    ))}
                  </div>
                  {[
                    { n: "Thieboudienne", p: "5 500 F", e: "🍛" },
                    { n: "Yassa Poulet", p: "4 800 F", e: "🍗" },
                    { n: "Jus de bissap", p: "1 000 F", e: "🥤" },
                  ].map((d) => (
                    <div key={d.n} className="mb-2 flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft text-lg">{d.e}</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold">{d.n}</p>
                        <p className="text-[9px] font-bold text-accent">{d.p}</p>
                      </div>
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent text-onaccent text-sm leading-none">+</div>
                    </div>
                  ))}
                </div>
                <div className="mx-4 mb-4 rounded-xl bg-accent px-3 py-2.5 text-center text-[10px] font-bold text-onaccent">
                  Voir le panier · 2 articles
                </div>
              </div>
            </div>

            <div className="absolute -left-2 top-24 hidden items-center gap-3 rounded-xl border border-line-strong bg-surface p-3 shadow-xl sm:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={demoQr} alt="QR code" className="h-12 w-12 rounded bg-white p-0.5" />
              <div>
                <p className="text-[10px] font-bold">Scan & commande</p>
                <p className="text-[9px] text-ink-subtle">Depuis la table</p>
              </div>
            </div>
            <div className="absolute -bottom-4 right-2 flex items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 py-2 shadow-xl">
              <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
              <span className="text-[10px] font-semibold">Cuisine notifiée</span>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Expérience client</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
              Un QR code. Et la commande part toute seule.
            </h2>
            <p className="mt-5 leading-relaxed text-ink-muted">
              Chaque table possède son propre QR code. Le client scanne, parcourt une carte
              magnifique, compose son panier et valide. La commande apparaît instantanément sur
              l'écran de votre équipe — sans attendre le serveur.
            </p>

            <div className="mt-8 space-y-4">
              {[
                { icon: QrCode, title: "QR unique par table", text: "Imprimez-le, posez-le, c'est prêt." },
                { icon: ReceiptText, title: "Commande instantanée", text: "Elle arrive directement en cuisine." },
                { icon: Clock3, title: "Suivi en direct", text: "Le client voit l'avancement de son plat." },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 rounded-xl border border-line bg-surface p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <item.icon size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="mt-1 text-xs text-ink-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link href="/menu/CEDRE01" target="_blank" className="btn-ghost mt-8 !text-sm">
              Essayer le menu QR <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= SITE WEB ================= */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Votre vitrine</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
              Un site web qui vous ressemble, sans développeur.
            </h2>
            <p className="mt-5 leading-relaxed text-ink-muted">
              Personnalisez les couleurs, les textes, les photos et les horaires. L'aperçu se met à
              jour en temps réel, puis vous publiez en un clic. Votre établissement a enfin une
              présence en ligne à la hauteur de sa cuisine.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                { icon: Globe2, label: "Adresse dédiée" },
                { icon: Sparkles, label: "Design premium" },
                { icon: Smartphone, label: "Responsive mobile" },
                { icon: Zap, label: "Publication instantanée" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 text-xs font-medium">
                  <s.icon size={15} className="text-accent" /> {s.label}
                </div>
              ))}
            </div>
            <Link href="/m/le-cedre" target="_blank" className="btn-accent mt-8 !text-sm">
              Voir le site démo <ArrowRight size={15} />
            </Link>
          </div>

          {/* Maquette site */}
          <div className="relative">
            <div className="absolute -inset-6 rounded-[3rem] bg-accent/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-canvas shadow-2xl">
              <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
                <div className="mx-auto rounded-md border border-line bg-canvas px-4 py-1 font-mono text-[10px] text-ink-subtle">
                  restaurateur.app/m/le-cedre
                </div>
              </div>
              <div className="p-5 sm:p-7">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-bold">Le Cèdre</p>
                  <div className="flex gap-3 text-[9px] text-ink-muted">
                    <span>La carte</span><span>À propos</span><span>Contact</span>
                  </div>
                  <div className="rounded-md bg-accent px-3 py-1.5 text-[9px] font-bold text-onaccent">Commander</div>
                </div>
                <div className="mt-5 rounded-xl px-5 py-9 text-center" style={{ background: "radial-gradient(ellipse at 50% 0%, rgb(var(--accent) / 0.16), transparent 65%)" }}>
                  <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-accent">Bienvenue</p>
                  <p className="mx-auto mt-2 max-w-xs font-display text-2xl font-bold leading-tight">
                    Une cuisine qui raconte notre terroir.
                  </p>
                  <p className="mx-auto mt-2 max-w-[250px] text-[10px] text-ink-muted">
                    Des produits frais, des recettes transmises et une élégance qui fait la différence.
                  </p>
                  <div className="mt-4 inline-block rounded-full bg-accent px-4 py-2 text-[9px] font-bold text-onaccent">Découvrir la carte</div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  {[
                    { n: "Thieboudienne", p: "5 500 F", e: "🍛" },
                    { n: "Yassa Poulet", p: "4 800 F", e: "🍗" },
                    { n: "Tiramisu", p: "2 500 F", e: "🍰" },
                  ].map((d) => (
                    <div key={d.n} className="overflow-hidden rounded-xl border border-line">
                      <div className="flex h-16 items-center justify-center bg-soft text-2xl">{d.e}</div>
                      <div className="p-2">
                        <p className="truncate text-[9px] font-bold">{d.n}</p>
                        <p className="text-[9px] font-bold text-accent">{d.p}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= COMMENT ÇA MARCHE ================= */}
      <section id="comment" className="border-y border-line bg-surface/40 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Simple à adopter</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
              Opérationnel en trois étapes.
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} className="relative rounded-2xl border border-line bg-surface p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <s.icon size={22} />
                  </div>
                  <span className="font-display text-3xl font-bold text-line-strong">{s.n}</span>
                </div>
                <h3 className="font-display text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.text}</p>
                {i < STEPS.length - 1 && (
                  <ChevronRight className="absolute -right-4 top-1/2 hidden h-7 w-7 -translate-y-1/2 text-accent md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RÔLES / ÉQUIPE ================= */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Esprit d'équipe</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px]">
              Chacun son rôle. Tout le monde synchronisé.
            </h2>
            <p className="mt-5 leading-relaxed text-ink-muted">
              Le cuisinier voit les commandes à préparer, le serveur suit ses tables, le caissier
              encaisse, le gérant garde une vue d'ensemble. Les permissions sont configurées pour
              que chacun se concentre sur son métier.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                { label: "Propriétaire", color: "#B4793A" },
                { label: "Gérant", color: "#3E7BD6" },
                { label: "Cuisinier", color: "#D4453F" },
                { label: "Serviteur", color: "#12A37A" },
                { label: "Caissier", color: "#8B5CF6" },
              ].map((r) => (
                <span key={r.label} className="badge border border-line bg-surface text-xs font-semibold" style={{ color: r.color }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.color }} /> {r.label}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: ReceiptText, title: "Cuisine", lines: ["Commandes à préparer", "Bons de service", "Temps de préparation"] },
              { icon: UsersRound, title: "Salle", lines: ["Tables occupées", "Commandes par serveur", "Notes clients"] },
              { icon: Boxes, title: "Réappro", lines: ["Alertes de rupture", "Niveaux de stock", "Coûts par plat"] },
              { icon: TrendingUp, title: "Direction", lines: ["Chiffre d'affaires", "Panier moyen", "Articles populaires"] },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-line bg-surface p-5">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <card.icon size={19} />
                </div>
                <p className="font-display text-sm font-bold">{card.title}</p>
                <div className="mt-3 space-y-2">
                  {card.lines.map((l) => (
                    <div key={l} className="flex items-center gap-2 text-[11px] text-ink-muted">
                      <Check size={12} className="text-accent" /> {l}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA FINAL ================= */}
      <section className="border-t border-line">
        <div className="relative overflow-hidden">
          <div className="glow-orb pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2" />
          <div className="relative mx-auto max-w-4xl px-5 py-24 text-center lg:px-8">
            <div className="mx-auto mb-7 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-onaccent shadow-lg">
              <UtensilsCrossed size={26} />
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Votre restaurant mérite mieux qu'un carnet.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-ink-muted">
              Créez votre espace gratuitement et découvrez à quel point la gestion peut devenir
              simple — et belle.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/register" className="btn-accent !px-8 !py-3.5">
                Créer mon espace <ArrowRight size={17} />
              </Link>
              <Link href="/login" className="btn-ghost !px-7 !py-3.5">
                J'ai déjà un compte
              </Link>
            </div>
            <p className="mt-6 text-xs text-ink-subtle">6 tables et 4 catégories créées automatiquement à l'inscription.</p>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-line bg-surface/40">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-onaccent">
                  <UtensilsCrossed size={18} />
                </div>
                <span className="font-display text-lg font-bold">Restaurateur</span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
                La suite tout-en-un qui simplifie le quotidien des restaurateurs et sublime
                l'expérience de leurs clients.
              </p>
            </div>
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-ink">Produit</p>
              <div className="space-y-2.5 text-sm text-ink-muted">
                <a href="#fonctionnalites" className="block hover:text-accent">Fonctionnalités</a>
                <a href="#demo" className="block hover:text-accent">Démo interactive</a>
                <a href="#comment" className="block hover:text-accent">Comment ça marche</a>
                <Link href="/register" className="block hover:text-accent">Créer un restaurant</Link>
              </div>
            </div>
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-ink">Accès</p>
              <div className="space-y-2.5 text-sm text-ink-muted">
                <Link href="/login" className="block hover:text-accent">Espace propriétaire</Link>
                <Link href="/m/le-cedre" className="block hover:text-accent">Site d'exemple</Link>
                <Link href="/menu/CEDRE01" className="block hover:text-accent">Menu QR d'exemple</Link>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-subtle">
            <span>© {new Date().getFullYear()} Restaurateur. Conçu pour les professionnels de la restauration.</span>
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-success" /> Tous les systèmes opérationnels</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
