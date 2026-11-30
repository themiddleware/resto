"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Smartphone,
  Trash2,
  Unlink,
  UserRound,
  Wallet,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { cn, formatPrice } from "@/lib/utils";
import {
  MOBILE_PROVIDERS,
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_METHODS,
} from "@/lib/constants";
import {
  closeCashSession,
  createSale,
  openCashSession,
  type CashCloseResult,
} from "@/app/actions/sales";
import type {
  PosOrder,
  PosProduct,
  PosRecentSale,
  PosSession,
} from "./types";

type CartLine = {
  key: string;
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
};

type Receipt = {
  receiptNumber: string;
  total: number;
  paid: number;
  change: number;
  paymentMethod: string;
  mobileProvider: string | null;
  customerName: string;
  itemCount: number;
};

type CaisseProps = {
  products: PosProduct[];
  categories: string[];
  orders: PosOrder[];
  session: PosSession | null;
  recentSales: PosRecentSale[];
  todayTotal: number;
  sessionSalesTotal: number;
  cashierName: string;
  restaurantName: string;
};

export function Caisse({
  products,
  categories,
  orders,
  session,
  recentSales,
  todayTotal,
  sessionSalesTotal,
  cashierName,
  restaurantName,
}: CaisseProps) {
  const router = useRouter();
  const [currentSession, setCurrentSession] = useState<PosSession | null>(session);
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [sourceOrder, setSourceOrder] = useState<PosOrder | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "MOBILE_MONEY">("CASH");
  const [mobileProvider, setMobileProvider] = useState<string>(MOBILE_PROVIDERS[0]);
  const [customerName, setCustomerName] = useState("");
  const [type, setType] = useState("TAKEAWAY");
  const [discount, setDiscount] = useState("0");
  const [amountPaid, setAmountPaid] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [modal, setModal] = useState<"open" | "close" | null>(null);
  const [floatValue, setFloatValue] = useState("0");
  const [openNote, setOpenNote] = useState("");
  const [closeValue, setCloseValue] = useState("");
  const [closeNotes, setCloseNotes] = useState("");
  const [closeSummary, setCloseSummary] = useState<CashCloseResult | null>(null);
  const [pending, startTransition] = useTransition();

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCategory = category === "Tous" || p.categoryName === category;
      const matchSearch = !q || p.name.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [products, category, search]);

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [cart]
  );
  const discountValue = sourceOrder
    ? 0
    : Math.max(0, Math.min(Number(discount) || 0, subtotal));
  const total = Math.max(0, subtotal - discountValue);
  const paidValue =
    paymentMethod === "CASH" && Number(amountPaid) > 0
      ? Number(amountPaid)
      : paymentMethod === "CASH"
        ? 0
        : total;
  const changeValue = Math.max(0, Math.round((paidValue - total) * 100) / 100);
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  function addToCart(product: PosProduct) {
    if (!product.available || sourceOrder) return;
    setCart((prev) => {
      const existing = prev.find((line) => line.menuItemId === product.id);
      if (existing) {
        return prev.map((line) =>
          line.menuItemId === product.id
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
      }
      return [
        ...prev,
        {
          key: `${product.id}-${Date.now()}`,
          menuItemId: product.id,
          name: product.name,
          unitPrice: product.price,
          quantity: 1,
        },
      ];
    });
  }

  function changeQuantity(key: string, delta: number) {
    if (sourceOrder) return;
    setCart((prev) =>
      prev
        .map((line) =>
          line.key === key ? { ...line, quantity: line.quantity + delta } : line
        )
        .filter((line) => line.quantity > 0)
    );
  }

  function loadOrder(order: PosOrder) {
    setSourceOrder(order);
    setCart(
      order.items.map((item, index) => ({
        key: `order-${order.id}-${index}`,
        menuItemId: "",
        name: item.name,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
      }))
    );
    setCustomerName(order.customerName ?? "");
    setType(order.type === "DINE_IN" || order.type === "DELIVERY" ? order.type : "TAKEAWAY");
    setDiscount("0");
    setAmountPaid("");
    setError("");
    setTab("products");
  }

  function detachOrder() {
    setSourceOrder(null);
    setCart([]);
    setCustomerName("");
    setDiscount("0");
    setAmountPaid("");
  }

  function resetSale() {
    setCart([]);
    setSourceOrder(null);
    setCustomerName("");
    setType("TAKEAWAY");
    setDiscount("0");
    setAmountPaid("");
    setNotes("");
    setError("");
  }

  function submitSale() {
    setError("");
    if (!currentSession) {
      setModal("open");
      return;
    }
    if (cart.length === 0) {
      setError("Ajoutez au moins un article avant d'encaisser.");
      return;
    }
    if (paymentMethod === "CASH" && paidValue < total) {
      setError("Le montant remis est inférieur au total à régler.");
      return;
    }

    startTransition(async () => {
      const result = await createSale({
        items: sourceOrder
          ? []
          : cart.map((line) => ({
              menuItemId: line.menuItemId,
              quantity: line.quantity,
            })),
        orderId: sourceOrder?.id ?? null,
        paymentMethod,
        mobileProvider: paymentMethod === "MOBILE_MONEY" ? mobileProvider : undefined,
        customerName,
        type,
        discount: Number(discount) || 0,
        amountPaid: paymentMethod === "CASH" ? Number(amountPaid) || 0 : undefined,
        notes,
      });

      if (!result.ok) {
        setError(result.error ?? "Impossible d'enregistrer la vente.");
        return;
      }

      setReceipt({
        receiptNumber: result.receiptNumber ?? "—",
        total: result.total ?? total,
        paid: result.paid ?? paidValue,
        change: result.change ?? changeValue,
        paymentMethod,
        mobileProvider: paymentMethod === "MOBILE_MONEY" ? mobileProvider : null,
        customerName,
        itemCount,
      });
      resetSale();
      router.refresh();
    });
  }

  function handleOpenSession() {
    setError("");
    const value = Number(floatValue);
    if (!Number.isFinite(value) || value < 0) {
      setError("Le fond de caisse doit être un montant valide.");
      return;
    }
    startTransition(async () => {
      const result = await openCashSession(value, openNote || undefined);
      if (!result.ok || !result.sessionId) {
        setError(result.error ?? "Impossible d'ouvrir la caisse.");
        return;
      }
      setCurrentSession({
        id: result.sessionId,
        cashierName,
        openingFloat: value,
        openedLabel: new Intl.DateTimeFormat("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      });
      setModal(null);
      setFloatValue("0");
      router.refresh();
    });
  }

  function handleCloseSession() {
    if (!currentSession) return;
    setError("");
    const value = Number(closeValue);
    if (!Number.isFinite(value) || value < 0) {
      setError("Le montant compté doit être un montant valide.");
      return;
    }
    startTransition(async () => {
      const result = await closeCashSession(
        currentSession.id,
        value,
        closeNotes || undefined
      );
      if (!result.ok) {
        setError(result.error ?? "Impossible de clôturer la caisse.");
        return;
      }
      setCloseSummary(result);
      setModal(null);
      setCurrentSession(null);
      setCloseValue("");
      setCloseNotes("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {/* Bandeau de session */}
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3",
          currentSession
            ? "border-success/25 bg-success/[0.06]"
            : "border-danger/25 bg-danger/[0.05]"
        )}
      >
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl",
            currentSession ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
          )}
        >
          {currentSession ? <Wallet size={18} /> : <AlertCircle size={18} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {currentSession ? "Caisse ouverte" : "Caisse fermée"}
          </p>
          <p className="text-xs text-ink-subtle">
            {currentSession
              ? `Ouverte à ${currentSession.openedLabel} par ${currentSession.cashierName} · Fond de caisse ${formatPrice(currentSession.openingFloat)}`
              : "Ouvrez la caisse pour pouvoir enregistrer des ventes."}
          </p>
        </div>
        <button
          className={currentSession ? "btn-ghost" : "btn-accent"}
          onClick={() => setModal(currentSession ? "close" : "open")}
          disabled={pending}
        >
          {currentSession ? (
            <>
              <CheckCircle2 size={16} /> Clôturer la caisse
            </>
          ) : (
            <>
              <Wallet size={16} /> Ouvrir la caisse
            </>
          )}
        </button>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        {/* Colonne gauche : catalogue / commandes */}
        <div className="space-y-5">
          <div className="inline-flex rounded-xl border border-line bg-soft/60 p-1">
            {(["products", "orders"] as const).map((value) => (
              <button
                key={value}
                onClick={() => setTab(value)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition",
                  tab === value
                    ? "bg-surface text-accent shadow-sm"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {value === "products" ? <ShoppingCart size={15} /> : <Receipt size={15} />}
                {value === "products" ? "Vente libre" : `Commandes à régler (${orders.length})`}
              </button>
            ))}
          </div>

          {tab === "products" ? (
            <div className="card overflow-hidden">
              <div className="space-y-3 border-b border-line p-4">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle"
                  />
                  <input
                    className="input pl-10"
                    placeholder="Rechercher un article…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                  {["Tous", ...categories].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition",
                        category === cat
                          ? "border-accent/30 bg-accent/10 text-accent"
                          : "border-line bg-soft/50 text-ink-muted hover:text-ink"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid max-h-[560px] grid-cols-2 gap-2.5 overflow-y-auto p-4 sm:grid-cols-3 lg:grid-cols-4">
                {filteredProducts.length === 0 && (
                  <p className="col-span-full py-10 text-center text-sm text-ink-muted">
                    Aucun article ne correspond à votre recherche.
                  </p>
                )}
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    disabled={!product.available || Boolean(sourceOrder)}
                    className={cn(
                      "group flex min-h-[106px] flex-col justify-between rounded-xl border border-line bg-canvas/50 p-3 text-left transition",
                      product.available && !sourceOrder
                        ? "hover:border-accent/40 hover:bg-accent/[0.06] hover:shadow-sm"
                        : "cursor-not-allowed opacity-50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-xs font-semibold leading-snug">
                        {product.name}
                      </p>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-onaccent">
                        <Plus size={14} />
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] text-ink-subtle">
                        {product.available ? product.categoryName ?? "Article" : "Indisponible"}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-accent">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h3 className="section-title">Commandes à encaisser</h3>
                <p className="mt-0.5 text-xs text-ink-subtle">
                  Le montant et les articles de la commande sont repris automatiquement.
                </p>
              </div>
              {orders.length === 0 ? (
                <div className="p-8 text-center">
                  <Receipt size={28} className="mx-auto mb-3 text-ink-subtle" />
                  <p className="text-sm font-medium">Aucune commande en attente de paiement</p>
                  <p className="mt-1 text-xs text-ink-subtle">
                    Les commandes créées apparaîtront ici dès qu&apos;elles seront prêtes.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {orders.map((order) => {
                    const meta =
                      ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES] ??
                      ORDER_STATUSES.PENDING;
                    return (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-soft/50"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-[11px] font-bold text-accent">
                          {order.tableNumber ?? "EM"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold">{order.label}</p>
                            <span
                              className="badge"
                              style={{ color: meta.color, background: meta.bg }}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            {ORDER_TYPES[order.type as keyof typeof ORDER_TYPES] ?? order.type} ·{" "}
                            {order.items.reduce((s, i) => s + i.quantity, 0)} article(s) ·{" "}
                            {order.createdLabel}
                          </p>
                        </div>
                        <span className="text-sm font-bold">{formatPrice(order.total)}</span>
                        <button
                          className="btn-accent !px-3 !py-2 text-xs"
                          onClick={() => loadOrder(order)}
                        >
                          Encaisser <ArrowRight size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Dernières ventes */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Clock3 size={15} className="text-accent" />
                <h3 className="section-title !text-base">Dernières ventes</h3>
              </div>
              <span className="text-xs font-semibold text-accent">
                {formatPrice(todayTotal)} aujourd&apos;hui
              </span>
            </div>
            {recentSales.length === 0 ? (
              <p className="px-5 py-7 text-center text-sm text-ink-muted">
                Aucune vente enregistrée aujourd&apos;hui.
              </p>
            ) : (
              <div className="divide-y divide-line">
                {recentSales.map((sale) => (
                  <div key={sale.id} className="flex items-center gap-3 px-5 py-2.5">
                    <span className="w-12 shrink-0 text-xs text-ink-subtle">{sale.timeLabel}</span>
                    <span className="min-w-0 flex-1 truncate text-xs">
                      <span className="font-mono font-medium">{sale.receiptNumber}</span>
                      <span className="ml-2 text-ink-subtle">
                        {sale.customerName ?? `${sale.itemsCount} article(s)`}
                      </span>
                    </span>
                    <span className="text-[10px] text-ink-subtle">
                      {PAYMENT_METHODS[sale.paymentMethod as keyof typeof PAYMENT_METHODS]?.short ??
                        sale.paymentMethod}
                    </span>
                    <span className="w-24 text-right text-xs font-semibold">
                      {formatPrice(sale.total)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Colonne droite : panier + paiement */}
        <div className="card overflow-hidden xl:sticky xl:top-24">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div className="flex items-center gap-2">
              <ShoppingCart size={17} className="text-accent" />
              <h3 className="section-title !text-base">Vente en cours</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                {itemCount} article{itemCount > 1 ? "s" : ""}
              </span>
              {cart.length > 0 && (
                <button
                  onClick={sourceOrder ? detachOrder : () => setCart([])}
                  className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-danger/10 hover:text-danger"
                  title={sourceOrder ? "Détacher la commande" : "Vider le panier"}
                >
                  {sourceOrder ? <Unlink size={15} /> : <Trash2 size={15} />}
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[340px] overflow-y-auto px-5">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="mb-3 rounded-2xl bg-soft p-4 text-ink-subtle">
                  <ShoppingCart size={26} />
                </div>
                <p className="text-sm font-medium">Panier vide</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Cliquez sur un article ou encaissez une commande.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-line">
                {cart.map((line) => (
                  <div key={line.key} className="flex items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{line.name}</p>
                      <p className="text-[11px] text-ink-subtle">
                        {formatPrice(line.unitPrice)} l&apos;unité
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-lg border border-line bg-soft/60 p-0.5">
                      <button
                        onClick={() => changeQuantity(line.key, -1)}
                        disabled={Boolean(sourceOrder)}
                        className="rounded-md p-1 text-ink-muted transition hover:bg-surface disabled:opacity-30"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{line.quantity}</span>
                      <button
                        onClick={() => changeQuantity(line.key, 1)}
                        disabled={Boolean(sourceOrder)}
                        className="rounded-md p-1 text-ink-muted transition hover:bg-surface disabled:opacity-30"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="w-20 text-right text-sm font-semibold">
                      {formatPrice(line.unitPrice * line.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 border-t border-line p-5">
            {sourceOrder && (
              <div className="flex items-start gap-2 rounded-xl border border-info/25 bg-info/[0.07] p-3 text-xs text-info">
                <Receipt size={15} className="mt-0.5 shrink-0" />
                <span>
                  Encaissement de <strong>{sourceOrder.label}</strong> — articles et montant
                  figés. Le passage en &quot;Payée&quot; est automatique.
                </span>
              </div>
            )}

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Sous-total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="discount" className="flex items-center gap-1.5 text-ink-muted">
                  Remise <span className="text-[10px]">(FCFA)</span>
                </label>
                <input
                  id="discount"
                  type="number"
                  min="0"
                  max={subtotal}
                  value={sourceOrder ? "0" : discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  disabled={Boolean(sourceOrder)}
                  className="input w-28 !py-1.5 text-right disabled:opacity-50"
                />
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total à régler</span>
                <span className="text-xl font-bold text-accent">{formatPrice(total)}</span>
              </div>
            </div>

            <div>
              <p className="label">Mode de paiement</p>
              <div className="grid grid-cols-2 gap-2">
                {(["CASH", "MOBILE_MONEY"] as const).map((method) => {
                  const active = paymentMethod === method;
                  const Icon = method === "CASH" ? Banknote : Smartphone;
                  return (
                    <button
                      key={method}
                      onClick={() => {
                        setPaymentMethod(method);
                        setAmountPaid("");
                      }}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition",
                        active
                          ? "border-accent/40 bg-accent/10 text-accent"
                          : "border-line bg-soft/40 text-ink-muted hover:text-ink"
                      )}
                    >
                      <Icon size={15} /> {PAYMENT_METHODS[method].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {paymentMethod === "MOBILE_MONEY" && (
              <div>
                <label htmlFor="provider" className="label">
                  Opérateur
                </label>
                <select
                  id="provider"
                  className="input"
                  value={mobileProvider}
                  onChange={(e) => setMobileProvider(e.target.value)}
                >
                  {MOBILE_PROVIDERS.map((provider) => (
                    <option key={provider} value={provider}>
                      {provider}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="customer" className="label">
                  Client <span className="normal-case text-ink-subtle">(facultatif)</span>
                </label>
                <div className="relative">
                  <UserRound
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                  />
                  <input
                    id="customer"
                    className="input pl-9"
                    placeholder="Nom du client"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="type" className="label">
                  Type de vente
                </label>
                <select
                  id="type"
                  className="input"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  disabled={Boolean(sourceOrder)}
                >
                  {Object.entries(ORDER_TYPES).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {paymentMethod === "CASH" && (
              <div>
                <label htmlFor="paid" className="label">
                  Montant remis par le client
                </label>
                <input
                  id="paid"
                  type="number"
                  min="0"
                  className="input text-right font-semibold"
                  placeholder={String(total)}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    className="rounded-lg border border-line bg-soft/50 px-2.5 py-1 text-[11px] font-medium hover:border-accent/30 hover:text-accent"
                    onClick={() => setAmountPaid(String(total))}
                  >
                    Montant exact
                  </button>
                  {[1000, 5000, 10000].map((bill) => (
                    <button
                      key={bill}
                      className="rounded-lg border border-line bg-soft/50 px-2.5 py-1 text-[11px] font-medium hover:border-accent/30 hover:text-accent"
                      onClick={() => setAmountPaid(String(Math.ceil(total / bill) * bill))}
                    >
                      {formatPrice(Math.ceil(total / bill) * bill)}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-soft/60 px-3 py-2 text-sm">
                  <span className="text-ink-muted">Monnaie à rendre</span>
                  <span className="font-bold text-success">{formatPrice(changeValue)}</span>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="note" className="label">
                Note <span className="normal-case text-ink-subtle">(facultatif)</span>
              </label>
              <input
                id="note"
                className="input"
                placeholder="Ex. client habituel, remarque…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/[0.07] p-3 text-xs text-danger">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              className="btn-accent w-full !py-3"
              onClick={submitSale}
              disabled={pending || cart.length === 0}
            >
              {pending ? "Enregistrement…" : "Encaisser la vente"}
              {!pending && <ChevronRight size={16} />}
            </button>
            <p className="text-center text-[10px] text-ink-subtle">
              {cashierName} · {restaurantName}
            </p>
          </div>
        </div>
      </div>

      {/* Ouverture de caisse */}
      <Modal
        open={modal === "open"}
        onClose={() => setModal(null)}
        title="Ouvrir la caisse"
        description="Déclarez le fond de caisse remis au début de votre service."
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="float" className="label">
              Fond de caisse (FCFA)
            </label>
            <input
              id="float"
              type="number"
              min="0"
              className="input"
              value={floatValue}
              onChange={(e) => setFloatValue(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="open-note" className="label">
              Note <span className="normal-case text-ink-subtle">(facultatif)</span>
            </label>
            <input
              id="open-note"
              className="input"
              placeholder="Ex. service du midi"
              value={openNote}
              onChange={(e) => setOpenNote(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-ghost" onClick={() => setModal(null)} disabled={pending}>
              Annuler
            </button>
            <button className="btn-accent" onClick={handleOpenSession} disabled={pending}>
              {pending ? "Ouverture…" : "Ouvrir la caisse"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Clôture de caisse */}
      <Modal
        open={modal === "close"}
        onClose={() => setModal(null)}
        title="Clôturer la caisse"
        description="Comptez l'argent disponible dans le tiroir-caisse."
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-soft/50 p-3 text-sm">
            <div className="flex justify-between py-0.5">
              <span className="text-ink-muted">Fond de caisse</span>
              <span className="font-semibold">
                {formatPrice(currentSession?.openingFloat ?? 0)}
              </span>
            </div>
            <div className="flex justify-between py-0.5">
              <span className="text-ink-muted">Ventes de la session</span>
              <span className="font-semibold">{formatPrice(sessionSalesTotal)}</span>
            </div>
          </div>
          <div>
            <label htmlFor="closing" className="label">
              Montant compté (FCFA)
            </label>
            <input
              id="closing"
              type="number"
              min="0"
              className="input"
              placeholder="0"
              value={closeValue}
              onChange={(e) => setCloseValue(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="close-note" className="label">
              Note de clôture <span className="normal-case text-ink-subtle">(facultatif)</span>
            </label>
            <input
              id="close-note"
              className="input"
              placeholder="Ex. écart expliqué par un pourboire"
              value={closeNotes}
              onChange={(e) => setCloseNotes(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-ghost" onClick={() => setModal(null)} disabled={pending}>
              Annuler
            </button>
            <button className="btn-accent" onClick={handleCloseSession} disabled={pending}>
              {pending ? "Clôture…" : "Confirmer la clôture"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Récapitulatif de clôture */}
      <Modal
        open={Boolean(closeSummary)}
        onClose={() => setCloseSummary(null)}
        title="Caisse clôturée"
        description="Récapitulatif de votre session."
        size="sm"
      >
        {closeSummary && (
          <div className="space-y-4">
            <div className="flex flex-col items-center py-2 text-center">
              <div className="mb-3 rounded-2xl bg-success/15 p-4 text-success">
                <CheckCircle2 size={30} />
              </div>
              <p className="text-3xl font-bold">{formatPrice(closeSummary.expected ?? 0)}</p>
              <p className="mt-1 text-sm text-ink-muted">Montant attendu en caisse</p>
            </div>
            <div className="space-y-2 rounded-xl border border-line bg-soft/50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Ventes enregistrées</span>
                <span className="font-semibold">{closeSummary.saleCount ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Écart constaté</span>
                <span
                  className={cn(
                    "font-semibold",
                    (closeSummary.difference ?? 0) === 0
                      ? "text-success"
                      : "text-danger"
                  )}
                >
                  {formatPrice(Math.abs(closeSummary.difference ?? 0))}
                  {(closeSummary.difference ?? 0) > 0 ? " (excédent)" : ""}
                  {(closeSummary.difference ?? 0) < 0 ? " (manque)" : ""}
                </span>
              </div>
            </div>
            <button
              className="btn-accent w-full"
              onClick={() => {
                setCloseSummary(null);
                router.refresh();
              }}
            >
              Terminer
            </button>
          </div>
        )}
      </Modal>

      {/* Ticket de vente */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Vente enregistrée"
        description="Le ticket est prêt."
        size="sm"
      >
        {receipt && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-dashed border-line-strong bg-canvas/60 p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                {restaurantName}
              </p>
              <p className="mt-3 font-mono text-lg font-bold">{receipt.receiptNumber}</p>
              <p className="mt-1 text-[11px] text-ink-subtle">
                {new Intl.DateTimeFormat("fr-FR", {
                  day: "2-digit",
                  month: "long",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date())}
              </p>
              <div className="my-4 border-t border-dashed border-line-strong" />
              <p className="text-sm text-ink-muted">
                {receipt.itemCount} article{receipt.itemCount > 1 ? "s" : ""}
                {receipt.customerName ? ` · ${receipt.customerName}` : ""}
              </p>
              <p className="mt-1 text-xs text-ink-subtle">
                {PAYMENT_METHODS[receipt.paymentMethod as keyof typeof PAYMENT_METHODS]?.label}
                {receipt.mobileProvider ? ` · ${receipt.mobileProvider}` : ""}
              </p>
              <div className="my-4 border-t border-dashed border-line-strong" />
              <p className="text-xs text-ink-muted">Total encaissé</p>
              <p className="text-3xl font-bold text-accent">{formatPrice(receipt.total)}</p>
              {receipt.paymentMethod === "CASH" && (
                <div className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Remis</span>
                    <span className="font-medium">{formatPrice(receipt.paid)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Monnaie rendue</span>
                    <span className="font-semibold text-success">
                      {formatPrice(receipt.change)}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button
                className="btn-ghost flex-1"
                onClick={() => {
                  setReceipt(null);
                  router.refresh();
                }}
              >
                Fermer
              </button>
              <button className="btn-accent flex-1" onClick={() => setReceipt(null)}>
                Nouvelle vente
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
