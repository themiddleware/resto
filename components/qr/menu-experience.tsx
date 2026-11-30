"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Minus,
  ShoppingBag,
  X,
  Check,
  CloudUpload,
  WifiOff,
  UtensilsCrossed,
  ArrowRight,
  Loader2,
  MapPin,
  Clock3,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Spinner } from "@/components/ui";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { createCustomerOrder } from "@/app/actions/orders";
import { queueOrder } from "@/lib/offline-queue";
import { CONNECTION_EVENT } from "@/components/pwa/offline-bootstrap";

export type QRCategory = { id: string; name: string; description: string | null };
export type QRItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  categoryId: string | null;
  tags: string[];
  featured: boolean;
};

const emojiFor = (category: string | null) => {
  const c = (category ?? "").toLowerCase();
  if (c.includes("entr")) return "🥗";
  if (c.includes("plat")) return "🍛";
  if (c.includes("dessert")) return "🍰";
  if (c.includes("boisson")) return "🥤";
  return "🍽️";
};

export function MenuExperience({
  restaurant,
  table,
  code,
  brand,
  categories,
  items,
  openingHours,
  address,
}: {
  restaurant: string;
  table: string;
  code: string;
  brand: string;
  categories: QRCategory[];
  items: QRItem[];
  openingHours: string;
  address: string | null;
}) {
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [showCart, setShowCart] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener(CONNECTION_EVENT, update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      window.removeEventListener(CONNECTION_EVENT, update);
    };
  }, []);

  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const visible = items.filter(
    (i) =>
      (category === "ALL" || i.categoryId === category) &&
      i.name.toLowerCase().includes(search.toLowerCase())
  );

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => ({ item: items.find((i) => i.id === id)!, qty }))
    .filter((x) => x.item && x.qty > 0);
  const count = cartItems.reduce((s, x) => s + x.qty, 0);
  const total = cartItems.reduce((s, x) => s + x.item.price * x.qty, 0);

  function add(id: string, delta: number) {
    setCart((prev) => {
      const next = { ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) };
      if (next[id] === 0) delete next[id];
      return next;
    });
  }

  function submit() {
    if (cartItems.length === 0) return setError("Votre panier est vide.");
    setError(null);

    const payload = {
      code,
      customerName: customerName || `Table ${table}`,
      notes,
      items: cartItems.map((x) => ({ menuItemId: x.item.id, quantity: x.qty })),
    };

    // Sans réseau, la commande est conservée sur l'appareil et partira
    // automatiquement dès la reconnexion (voir OfflineBootstrap).
    if (!navigator.onLine) {
      queueOrder(payload);
      setCart({});
      setShowCart(false);
      setOrderId("offline");
      return;
    }

    startTransition(async () => {
      const res = await createCustomerOrder(payload);
      if (res.ok && res.orderId) {
        setOrderId(res.orderId);
        setCart({});
        setShowCart(false);
      } else {
        setError(res.error ?? "Impossible d'envoyer la commande.");
      }
    });
  }

  if (orderId) {
    const offline = orderId === "offline";
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center" style={{ "--brand": brand } as React.CSSProperties}>
        <div className="animate-fade-in">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full" style={{ background: "rgb(var(--brand) / 0.1)", color: "rgb(var(--brand))" }}>
            {offline ? <CloudUpload size={40} /> : <Check size={40} />}
          </div>
          <h1 className="text-3xl font-bold">
            {offline ? "Commande enregistrée !" : "Commande envoyée !"}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-ink-muted">
            {offline
              ? "Vous êtes hors connexion. Votre commande reste sur cet appareil et partira automatiquement dès que le réseau revient."
              : "Votre commande a été transmise à la cuisine. Vous pouvez suivre son avancement ci-dessous."}
          </p>
          {offline ? (
            <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted">
              Pas besoin d&apos;attendre : vous pouvez déjà consulter la carte et passer une autre commande.
            </div>
          ) : (
            <>
              <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
                <p className="text-xs uppercase tracking-wider text-ink-subtle">Référence</p>
                <p className="mt-2 font-mono text-xl font-bold" style={{ color: "rgb(var(--brand))" }}>#{orderId.slice(-8).toUpperCase()}</p>
              </div>
              <Link href={`/order/${orderId}`} className="btn-accent mt-8 w-full py-3.5">
                Suivre ma commande <ArrowRight size={16} />
              </Link>
            </>
          )}
          <button onClick={() => setOrderId(null)} className="mt-4 text-sm text-ink-muted hover:text-ink">
            Retour à la carte
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pb-28" style={{ "--brand": brand } as React.CSSProperties}>
      {/* En-tête */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-onaccent font-bold" style={{ background: "rgb(var(--brand))" }}>
              {restaurant.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">{restaurant}</p>
              <p className="text-[11px] text-ink-subtle">Carte digitale</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold" style={{ borderColor: "rgb(var(--brand) / 0.25)", color: "rgb(var(--brand))", background: "rgb(var(--brand) / 0.05)" }}>
              <UtensilsCrossed size={13} /> Table {table}
            </div>
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="flex items-center justify-center gap-2 border-b border-accent/20 bg-accent/10 px-5 py-2.5 text-center text-xs font-semibold text-accent">
          <WifiOff size={14} /> Hors connexion — vos commandes partiront à la reconnexion
        </div>
      )}

      {/* Hero */}
      <section className="border-b border-line px-5 py-10 text-center" style={{ background: `radial-gradient(ellipse at 50% 0%, rgb(var(--brand) / 0.09), transparent 65%)` }}>
        <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: "rgb(var(--brand))" }}>Bienvenue</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Que désirez-vous aujourd'hui ?</h1>
        <p className="mt-3 text-sm text-ink-muted">Parcourez notre carte et commandez directement depuis votre table.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs text-ink-subtle">
          <span className="flex items-center gap-1.5"><Clock3 size={13} /> {openingHours}</span>
          {address && <span className="flex items-center gap-1.5"><MapPin size={13} /> {address}</span>}
        </div>
      </section>

      {/* Recherche & catégories */}
      <div className="sticky top-16 z-20 border-b border-line bg-canvas/95 px-5 py-3 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl">
          <div className="relative mb-3">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input !py-3 !pl-10"
              placeholder="Rechercher un plat..."
            />
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            <button
              onClick={() => setCategory("ALL")}
              className={cn("shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition", category === "ALL" ? "text-onaccent" : "border border-line bg-soft text-ink-muted")}
              style={category === "ALL" ? { background: "rgb(var(--brand))" } : undefined}
            >
              Tout
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={cn("shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition", category === c.id ? "text-onaccent" : "border border-line bg-soft text-ink-muted")}
                style={category === c.id ? { background: "rgb(var(--brand))" } : undefined}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Articles */}
      <main className="mx-auto max-w-5xl px-5 py-8">
        {visible.length === 0 ? (
          <div className="py-16 text-center text-ink-muted">Aucun article trouvé.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => {
              const qty = cart[item.id] ?? 0;
              return (
                <div key={item.id} className="group overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-line-strong">
                  <div className="relative flex h-36 items-center justify-center" style={{ background: `linear-gradient(135deg, rgb(var(--brand) / 0.1), rgb(var(--surface)))` }}>
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-5xl">{emojiFor(item.categoryId ? categoryName.get(item.categoryId) ?? null : null)}</span>
                    )}
                    {item.featured && (
                      <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold text-onaccent" style={{ background: "rgb(var(--brand))" }}>★ Vedette</span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold leading-snug">{item.name}</h3>
                      <span className="shrink-0 font-bold" style={{ color: "rgb(var(--brand))" }}>{formatPrice(item.price)}</span>
                    </div>
                    {item.description && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">{item.description}</p>}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {item.tags.slice(0, 2).map((t) => <span key={t} className="badge bg-soft text-ink-subtle">{t}</span>)}
                      </div>
                      {qty > 0 ? (
                        <div className="flex items-center gap-2 rounded-xl px-2 py-1.5" style={{ background: "rgb(var(--brand) / 0.1)" }}>
                          <button onClick={() => add(item.id, -1)} className="flex h-6 w-6 items-center justify-center rounded-lg text-onaccent hover:bg-softstrong" style={{ color: "rgb(var(--brand))" }}><Minus size={14} /></button>
                          <span className="w-4 text-center text-sm font-bold" style={{ color: "rgb(var(--brand))" }}>{qty}</span>
                          <button onClick={() => add(item.id, 1)} className="flex h-6 w-6 items-center justify-center rounded-lg text-onaccent hover:bg-softstrong" style={{ color: "rgb(var(--brand))" }}><Plus size={14} /></button>
                        </div>
                      ) : (
                        <button onClick={() => add(item.id, 1)} className="flex h-9 w-9 items-center justify-center rounded-xl text-onaccent transition hover:brightness-110" style={{ background: "rgb(var(--brand))" }} title="Ajouter">
                          <Plus size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Barre panier */}
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line-strong bg-surface/95 p-4 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center gap-4">
            <button onClick={() => setShowCart(true)} className="btn-accent flex-1 py-3.5">
              <ShoppingBag size={17} />
              Voir le panier · {count} article{count > 1 ? "s" : ""}
              <span className="ml-auto font-bold">{formatPrice(total)}</span>
            </button>
          </div>
        </div>
      )}

      {/* Panier */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <div className="absolute inset-0 bg-overlay/70 backdrop-blur-sm" onClick={() => setShowCart(false)} />
          <div className="relative max-h-[88vh] w-full max-w-md animate-fade-in overflow-hidden rounded-t-3xl border border-line-strong bg-surface sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <h2 className="text-lg font-bold">Votre commande</h2>
                <p className="text-xs text-ink-subtle">Table {table} · {count} article{count > 1 ? "s" : ""}</p>
              </div>
              <button onClick={() => setShowCart(false)} className="rounded-lg p-2 text-ink-muted hover:bg-soft"><X size={20} /></button>
            </div>

            <div className="max-h-[45vh] overflow-y-auto px-6 py-4">
              {cartItems.map(({ item, qty }) => (
                <div key={item.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-ink-subtle">{formatPrice(item.price)} l'unité</p>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-soft p-1">
                    <button onClick={() => add(item.id, -1)} className="p-1 text-ink-muted hover:text-ink"><Minus size={13} /></button>
                    <span className="w-4 text-center text-xs font-bold">{qty}</span>
                    <button onClick={() => add(item.id, 1)} className="p-1 text-ink-muted hover:text-ink"><Plus size={13} /></button>
                  </div>
                  <span className="w-20 text-right text-sm font-semibold">{formatPrice(item.price * qty)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-line bg-canvas/40 px-6 py-5">
              <input
                className="input mb-3"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Votre nom (optionnel)"
              />
              <input
                className="input mb-4"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Une remarque ? (ex : sans piment)"
              />
              {error && <p className="mb-3 text-sm text-danger">{error}</p>}
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-ink-muted">Total</span>
                <span className="text-2xl font-bold" style={{ color: "rgb(var(--brand))" }}>{formatPrice(total)}</span>
              </div>
              <button onClick={submit} disabled={pending || count === 0} className="btn-accent w-full py-3.5">
                {pending ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                {pending ? "Envoi en cours..." : "Envoyer la commande"}
              </button>
              <p className="mt-3 text-center text-[11px] text-ink-subtle">Votre commande sera envoyée directement en cuisine.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
