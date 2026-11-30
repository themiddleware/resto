"use client";

import { useMemo, useState, useTransition } from "react";
import {
  Plus,
  Search,
  X,
  ArrowRight,
  Check,
  Ban,
  Clock3,
  UtensilsCrossed,
  Truck,
  ShoppingBag,
  Eye,
} from "lucide-react";
import { ORDER_STATUSES, ORDER_STATUS_FLOW, ORDER_TYPES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { Badge, Card, EmptyState, Field, PageHeader, Spinner } from "@/components/ui";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { createOrder, updateOrderStatus } from "@/app/actions/orders";
import { cn } from "@/lib/utils";

export type BoardOrder = {
  id: string;
  status: string;
  type: string;
  total: number;
  customerName: string | null;
  notes: string | null;
  createdLabel: string;
  tableNumber: string | null;
  tableId: string | null;
  serverName: string | null;
  items: {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    notes: string | null;
    status: string;
  }[];
};

export type BoardTable = {
  id: string;
  number: string;
  seats: number;
  status: string;
  location: string | null;
};

export type BoardMenuItem = {
  id: string;
  name: string;
  price: number;
  categoryName: string | null;
  available: boolean;
};

const typeIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  DINE_IN: UtensilsCrossed,
  TAKEAWAY: ShoppingBag,
  DELIVERY: Truck,
};

export function OrdersBoard({
  orders,
  tables,
  menuItems,
  autoOpen = false,
}: {
  orders: BoardOrder[];
  tables: BoardTable[];
  menuItems: BoardMenuItem[];
  autoOpen?: boolean;
}) {
  const [filter, setFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<BoardOrder | null>(null);
  const [showNew, setShowNew] = useState(autoOpen);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: orders.length };
    Object.keys(ORDER_STATUSES).forEach((s) => (c[s] = 0));
    orders.forEach((o) => (c[o.status] = (c[o.status] ?? 0) + 1));
    return c;
  }, [orders]);

  const filtered = useMemo(
    () => (filter === "ALL" ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter]
  );

  function advance(order: BoardOrder) {
    const idx = ORDER_STATUS_FLOW.indexOf(order.status as (typeof ORDER_STATUS_FLOW)[number]);
    if (idx < 0 || idx >= ORDER_STATUS_FLOW.length - 1) return;
    const next = ORDER_STATUS_FLOW[idx + 1];
    startTransition(async () => {
      await updateOrderStatus(order.id, next);
      setSelected(null);
      setMessage(`Commande passée en « ${ORDER_STATUSES[next].label} ».`);
      setTimeout(() => setMessage(null), 3000);
    });
  }

  function cancel() {
    if (!cancelId) return;
    startTransition(async () => {
      await updateOrderStatus(cancelId, "CANCELLED");
      setCancelId(null);
      setSelected(null);
      setMessage("Commande annulée.");
      setTimeout(() => setMessage(null), 3000);
    });
  }

  return (
    <div>
      <PageHeader
        title="Commandes"
        description="Créez, suivez et encaissez les commandes de votre établissement."
        action={
          <button className="btn-accent" onClick={() => setShowNew(true)}>
            <Plus size={16} /> Nouvelle commande
          </button>
        }
      />

      {message && (
        <div className="mb-5 animate-fade-in rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">
          {message}
        </div>
      )}

      {/* Filtres */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter("ALL")}
          className={cn(
            "shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
            filter === "ALL"
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-line bg-soft/60 text-ink-muted hover:text-ink"
          )}
        >
          Toutes <span className="ml-1 opacity-60">{counts.ALL}</span>
        </button>
        {Object.entries(ORDER_STATUSES).map(([key, meta]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
              filter === key
                ? "bg-softstrong text-ink"
                : "border-line bg-soft/60 text-ink-muted hover:text-ink"
            )}
            style={filter === key ? { borderColor: `${meta.color}60` } : undefined}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
            {meta.label} <span className="opacity-60">{counts[key] ?? 0}</span>
          </button>
        ))}
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Aucune commande ici"
          description="Les commandes apparaîtront dans cette catégorie dès leur création."
          action={<button className="btn-accent" onClick={() => setShowNew(true)}><Plus size={16} /> Créer une commande</button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((order) => {
            const meta = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES] ?? ORDER_STATUSES.PENDING;
            const TypeIcon = typeIcons[order.type] ?? UtensilsCrossed;
            const idx = ORDER_STATUS_FLOW.indexOf(order.status as (typeof ORDER_STATUS_FLOW)[number]);
            const next = idx >= 0 && idx < ORDER_STATUS_FLOW.length - 1 ? ORDER_STATUS_FLOW[idx + 1] : null;
            return (
              <Card key={order.id} hover className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-sm font-bold text-accent">
                      {order.tableNumber ?? <TypeIcon size={18} />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{order.customerName ?? `Table ${order.tableNumber ?? "—"}`}</p>
                      <p className="flex items-center gap-1.5 text-xs text-ink-subtle">
                        <Clock3 size={11} /> {order.createdLabel}
                      </p>
                    </div>
                  </div>
                  <Badge color={meta.color} bg={meta.bg} dot>{meta.label}</Badge>
                </div>

                <div className="my-4 flex-1 space-y-1.5">
                  {order.items.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="truncate text-ink-muted">
                        <span className="mr-1.5 font-semibold text-accent">{item.quantity}×</span>
                        {item.name}
                      </span>
                      <span className="shrink-0 text-xs text-ink-subtle">{formatPrice(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <p className="text-xs text-ink-subtle">+ {order.items.length - 4} autre(s) article(s)</p>
                  )}
                </div>

                <div className="divider mb-4" />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-ink-subtle">Total</p>
                    <p className="text-lg font-bold">{formatPrice(order.total)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelected(order)}
                      className="btn-ghost !px-3 !py-2"
                      title="Détails"
                    >
                      <Eye size={16} />
                    </button>
                    {next && (
                      <button
                        onClick={() => advance(order)}
                        disabled={pending}
                        className="btn-accent !px-3 !py-2"
                        title={`Passer en ${ORDER_STATUSES[next].label}`}
                      >
                        {pending ? <Spinner size={14} /> : <ArrowRight size={16} />}
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-ink-subtle">
                  {ORDER_TYPES[order.type as keyof typeof ORDER_TYPES]}
                  {order.serverName ? ` · ${order.serverName}` : ""}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Détail */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Commande ${selected?.tableNumber ? `— Table ${selected.tableNumber}` : ""}`}
        description={selected ? `${ORDER_TYPES[selected.type as keyof typeof ORDER_TYPES]} · ${selected.createdLabel}` : ""}
      >
        {selected && (
          <div>
            <div className="mb-5 flex items-center justify-between">
              <Badge
                color={(ORDER_STATUSES[selected.status as keyof typeof ORDER_STATUSES] ?? ORDER_STATUSES.PENDING).color}
                dot
              >
                {(ORDER_STATUSES[selected.status as keyof typeof ORDER_STATUSES] ?? ORDER_STATUSES.PENDING).label}
              </Badge>
              <span className="text-xl font-bold text-accent">{formatPrice(selected.total)}</span>
            </div>

            <div className="overflow-hidden rounded-xl border border-line">
              {selected.items.map((item, i) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 text-sm",
                    i > 0 && "border-t border-line"
                  )}
                >
                  <div>
                    <p className="font-medium">{item.name} <span className="text-accent">×{item.quantity}</span></p>
                    {item.notes && <p className="text-xs text-ink-subtle">{item.notes}</p>}
                  </div>
                  <span className="text-ink-muted">{formatPrice(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            {selected.notes && (
              <div className="mt-4 rounded-xl border border-accent/20 bg-accent/[0.06] p-3 text-sm text-accent">
                📝 {selected.notes}
              </div>
            )}
            {selected.serverName && (
              <p className="mt-4 text-xs text-ink-subtle">Servi par {selected.serverName}</p>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-line pt-5">
              <button className="btn-danger" onClick={() => setCancelId(selected.id)} disabled={pending}>
                <Ban size={15} /> Annuler
              </button>
              {selected.status !== "PAID" && selected.status !== "CANCELLED" && (
                <button className="btn-accent" onClick={() => advance(selected)} disabled={pending}>
                  {selected.status === "SERVED" ? <Check size={15} /> : <ArrowRight size={15} />}
                  {selected.status === "SERVED"
                    ? "Encaisser"
                    : `Passer en ${ORDER_STATUSES[ORDER_STATUS_FLOW[ORDER_STATUS_FLOW.indexOf(selected.status as (typeof ORDER_STATUS_FLOW)[number]) + 1]]?.label ?? "suivant"}`}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={cancel}
        title="Annuler cette commande ?"
        description="Cette action est définitive. La commande sera marquée comme annulée."
        confirmLabel="Annuler la commande"
        loading={pending}
      />

      {showNew && (
        <NewOrderModal
          tables={tables}
          menuItems={menuItems}
          onClose={() => setShowNew(false)}
        />
      )}
    </div>
  );
}

function NewOrderModal({
  tables,
  menuItems,
  onClose,
}: {
  tables: BoardTable[];
  menuItems: BoardMenuItem[];
  onClose: () => void;
}) {
  const [type, setType] = useState("DINE_IN");
  const [tableId, setTableId] = useState(tables.find((t) => t.status === "FREE")?.id ?? tables[0]?.id ?? "");
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const categories = useMemo(
    () => [...new Set(menuItems.map((m) => m.categoryName).filter(Boolean) as string[])],
    [menuItems]
  );

  const visible = menuItems.filter(
    (m) =>
      m.available &&
      (category === "ALL" || m.categoryName === category) &&
      m.name.toLowerCase().includes(search.toLowerCase())
  );

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => ({ item: menuItems.find((m) => m.id === id)!, qty }))
    .filter((x) => x.item && x.qty > 0);
  const total = cartItems.reduce((s, x) => s + x.item.price * x.qty, 0);

  function add(id: string, delta: number) {
    setCart((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));
  }

  function submit() {
    if (cartItems.length === 0) {
      setError("Ajoutez au moins un article à la commande.");
      return;
    }
    if (type === "DINE_IN" && !tableId) {
      setError("Sélectionnez une table.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await createOrder({
        tableId: type === "DINE_IN" ? tableId : null,
        type,
        customerName: customerName || (type === "DINE_IN" ? undefined : "Client"),
        notes,
        items: cartItems.map((x) => ({ menuItemId: x.item.id, quantity: x.qty })),
      });
      if (res.ok) onClose();
      else setError(res.error ?? "Une erreur est survenue.");
    });
  }

  return (
    <Modal open onClose={onClose} title="Nouvelle commande" description="Composez la commande et validez en caisse." size="lg">
      <div className="space-y-5">
        {/* Type & table */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="label">Type de commande</span>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ORDER_TYPES).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setType(key)}
                  className={cn(
                    "rounded-xl border px-2 py-2.5 text-xs font-medium transition",
                    type === key
                      ? "border-accent/50 bg-accent/10 text-accent"
                      : "border-line bg-soft/60 text-ink-muted hover:text-ink"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <Field label={type === "DINE_IN" ? "Table" : "Nom du client"}>
            {type === "DINE_IN" ? (
              <select className="input" value={tableId} onChange={(e) => setTableId(e.target.value)}>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.number} · {t.seats} places · {t.location}
                  </option>
                ))}
              </select>
            ) : (
              <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nom ou référence" />
            )}
          </Field>
        </div>

        {/* Recherche & catégories */}
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
            <input className="input !pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un plat..." />
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            <button
              onClick={() => setCategory("ALL")}
              className={cn("shrink-0 rounded-lg px-3 py-2 text-xs", category === "ALL" ? "bg-accent text-onaccent font-semibold" : "bg-soft text-ink-muted")}
            >
              Tout
            </button>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn("shrink-0 rounded-lg px-3 py-2 text-xs", category === c ? "bg-accent text-onaccent font-semibold" : "bg-soft text-ink-muted")}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Articles */}
        <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {visible.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-xl border border-line bg-canvas/40 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.name}</p>
                <p className="text-xs text-accent">{formatPrice(m.price)}</p>
              </div>
              {cart[m.id] ? (
                <div className="flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 p-1">
                  <button onClick={() => add(m.id, -1)} className="flex h-6 w-6 items-center justify-center rounded-md text-accent hover:bg-accent/20">−</button>
                  <span className="w-4 text-center text-xs font-bold text-accent">{cart[m.id]}</span>
                  <button onClick={() => add(m.id, 1)} className="flex h-6 w-6 items-center justify-center rounded-md text-accent hover:bg-accent/20">+</button>
                </div>
              ) : (
                <button onClick={() => add(m.id, 1)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-soft text-ink-muted hover:bg-accent hover:text-onaccent">
                  <Plus size={16} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Notes */}
        <Field label="Note (optionnelle)">
          <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex : sans oignon, sauce à part..." />
        </Field>

        {error && <p className="text-sm text-danger">{error}</p>}

        {/* Récapitulatif */}
        <div className="rounded-xl border border-accent/20 bg-accent/[0.05] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold">Récapitulatif</span>
            <span className="text-xs text-ink-subtle">{cartItems.reduce((s, x) => s + x.qty, 0)} article(s)</span>
          </div>
          {cartItems.length === 0 ? (
            <p className="text-xs text-ink-subtle">Aucun article sélectionné.</p>
          ) : (
            <div className="mb-3 flex flex-wrap gap-2">
              {cartItems.map((x) => (
                <span key={x.item.id} className="badge bg-soft text-ink-muted">
                  {x.qty}× {x.item.name}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between border-t border-line pt-3">
            <span className="text-sm text-ink-muted">Total</span>
            <span className="text-xl font-bold text-accent">{formatPrice(total)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-accent" onClick={submit} disabled={pending}>
            {pending ? <Spinner size={16} /> : <Check size={16} />}
            {pending ? "Validation..." : "Valider la commande"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
