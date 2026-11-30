"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  Banknote,
  Download,
  History,
  Receipt,
  RotateCcw,
  Search,
  Smartphone,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { ConfirmModal, Modal } from "@/components/ui/Modal";
import { Badge, Card, CardBody, EmptyState, StatCard } from "@/components/ui";
import { cn, formatPrice } from "@/lib/utils";
import { ORDER_TYPES, PAYMENT_METHODS, SALE_STATUSES } from "@/lib/constants";
import { refundSale } from "@/app/actions/sales";
import type { SaleRow } from "./types";

type SessionRow = {
  id: string;
  openedLabel: string;
  closedLabel: string;
  openingFloat: number;
  totalSales: number;
  closingAmount: number;
  cashierName: string;
  notes: string | null;
};

type Period = "today" | "7d" | "all";
type MethodFilter = "ALL" | "CASH" | "MOBILE_MONEY";

function localKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function SalesHistory({
  sales,
  sessions,
}: {
  sales: SaleRow[];
  sessions: SessionRow[];
}) {
  const [period, setPeriod] = useState<Period>("today");
  const [method, setMethod] = useState<MethodFilter>("ALL");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<SaleRow | null>(null);
  const [toRefund, setToRefund] = useState<SaleRow | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const todayKey = localKey(new Date());
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 6);
    weekAgo.setHours(0, 0, 0, 0);
    const weekKey = localKey(weekAgo);
    const q = search.trim().toLowerCase();

    return sales.filter((sale) => {
      if (period === "today" && sale.dateKey !== todayKey) return false;
      if (period === "7d" && sale.dateKey < weekKey) return false;
      if (method !== "ALL" && sale.paymentMethod !== method) return false;
      if (
        q &&
        !sale.receiptNumber.toLowerCase().includes(q) &&
        !sale.customerName?.toLowerCase().includes(q) &&
        !sale.cashierName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sales, period, method, search]);

  const completed = filtered.filter((s) => s.status === "COMPLETED");
  const revenue = completed.reduce((sum, s) => sum + s.total, 0);
  const refunded = filtered.filter((s) => s.status === "REFUNDED");
  const average = completed.length ? Math.round(revenue / completed.length) : 0;
  const cashTotal = completed
    .filter((s) => s.paymentMethod === "CASH")
    .reduce((sum, s) => sum + s.total, 0);
  const mobileTotal = completed
    .filter((s) => s.paymentMethod === "MOBILE_MONEY")
    .reduce((sum, s) => sum + s.total, 0);

  const last7 = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      date.setHours(0, 0, 0, 0);
      const key = localKey(date);
      const total = sales
        .filter((s) => s.dateKey === key && s.status === "COMPLETED")
        .reduce((sum, s) => sum + s.total, 0);
      return {
        key,
        label: new Intl.DateTimeFormat("fr-FR", { weekday: "short" })
          .format(date)
          .slice(0, 3),
        total,
      };
    });
  }, [sales]);
  const maxDay = Math.max(1, ...last7.map((d) => d.total));

  function exportCsv() {
    const header = [
      "Ticket",
      "Date",
      "Client",
      "Type",
      "Paiement",
      "Articles",
      "Sous-total",
      "Remise",
      "Total",
      "Statut",
      "Caissier",
    ];
    const lines = filtered.map((s) =>
      [
        s.receiptNumber,
        s.createdLabel,
        s.customerName ?? "",
        ORDER_TYPES[s.type as keyof typeof ORDER_TYPES] ?? s.type,
        PAYMENT_METHODS[s.paymentMethod as keyof typeof PAYMENT_METHODS]?.label ?? s.paymentMethod,
        s.items.reduce((sum, i) => sum + i.quantity, 0),
        s.subtotal,
        s.discount,
        s.total,
        SALE_STATUSES[s.status as keyof typeof SALE_STATUSES]?.label ?? s.status,
        s.cashierName,
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(";")
    );
    const csv = `\uFEFF${header.join(";")}\n${lines.join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ventes-${localKey(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function confirmRefund() {
    if (!toRefund) return;
    setError("");
    startTransition(async () => {
      const result = await refundSale(toRefund.id);
      if (!result.ok) {
        setError(result.error ?? "Remboursement impossible.");
        return;
      }
      setToRefund(null);
      window.location.reload();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Chiffre d'affaires"
          value={formatPrice(revenue)}
          icon={TrendingUp}
          hint="Ventes encaissées sur la période"
        />
        <StatCard
          label="Nombre de ventes"
          value={completed.length}
          icon={Receipt}
          tone="info"
          hint={`${refunded.length} remboursement${refunded.length > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Panier moyen"
          value={formatPrice(average)}
          icon={Wallet}
          tone="success"
          hint="Par vente encaissée"
        />
        <StatCard
          label="Part Mobile Money"
          value={revenue ? `${Math.round((mobileTotal / revenue) * 100)}%` : "0%"}
          icon={Smartphone}
          tone="accent"
          hint={formatPrice(mobileTotal)}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="border-b border-line px-5 py-4">
            <h3 className="section-title">Activité des 7 derniers jours</h3>
            <p className="mt-0.5 text-xs text-ink-subtle">Encaissements par jour</p>
          </div>
          <CardBody>
            <div className="flex h-36 items-end gap-2">
              {last7.map((day) => (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[9px] font-medium text-ink-subtle">
                    {day.total > 0 ? `${Math.round(day.total / 1000)}k` : ""}
                  </span>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-accent/25 to-accent transition-all"
                    style={{ height: `${Math.max(5, (day.total / maxDay) * 100)}%` }}
                    title={formatPrice(day.total)}
                  />
                  <span className="text-[10px] text-ink-subtle">{day.label}</span>
                </div>
              ))}
            </div>
            <div className="divider my-4" />
            <div className="space-y-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <Banknote size={13} className="text-success" /> Espèces
                  </span>
                  <span className="font-semibold">{formatPrice(cashTotal)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-soft">
                  <div
                    className="h-full rounded-full bg-success"
                    style={{ width: `${revenue ? (cashTotal / revenue) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <Smartphone size={13} className="text-[#8B5CF6]" /> Mobile Money
                  </span>
                  <span className="font-semibold">{formatPrice(mobileTotal)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-soft">
                  <div
                    className="h-full rounded-full bg-[#8B5CF6]"
                    style={{ width: `${revenue ? (mobileTotal / revenue) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4">
            <h3 className="section-title">Dernières clôtures</h3>
            <p className="mt-0.5 text-xs text-ink-subtle">Sessions de caisse fermées</p>
          </div>
          <CardBody className="space-y-3">
            {sessions.length === 0 ? (
              <p className="text-sm text-ink-muted">Aucune clôture enregistrée.</p>
            ) : (
              sessions.map((session) => {
                const expected = session.openingFloat + session.totalSales;
                const difference = session.closingAmount - expected;
                return (
                  <div
                    key={session.id}
                    className="rounded-xl border border-line bg-soft/40 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">{session.cashierName}</p>
                      <Badge
                        color={difference >= 0 ? "#12A37A" : "#D4453F"}
                        dot
                      >
                        {difference >= 0 ? "Excédent" : "Manque"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-subtle">
                      {session.openedLabel} → {session.closedLabel}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-ink-muted">Compté</span>
                      <span className="font-semibold">
                        {formatPrice(session.closingAmount)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <div className="mr-auto">
            <h3 className="section-title">Historique des ventes</h3>
            <p className="mt-0.5 text-xs text-ink-subtle">
              {filtered.length} vente{filtered.length > 1 ? "s" : ""} sur la sélection
            </p>
          </div>
          <button className="btn-ghost !py-2" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download size={15} /> Exporter CSV
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <div className="inline-flex rounded-xl border border-line bg-soft/60 p-0.5">
            {([
              ["today", "Aujourd'hui"],
              ["7d", "7 jours"],
              ["all", "Tout"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setPeriod(key)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  period === key
                    ? "bg-surface text-accent shadow-sm"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-xl border border-line bg-soft/60 p-0.5">
            {([
              ["ALL", "Tous modes"],
              ["CASH", "Espèces"],
              ["MOBILE_MONEY", "Mobile Money"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setMethod(key)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  method === key
                    ? "bg-surface text-accent shadow-sm"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative ml-auto min-w-[200px] flex-1 sm:max-w-xs">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
            />
            <input
              className="input !py-2 pl-9"
              placeholder="Ticket, client, caissier…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-4 flex items-center gap-2 rounded-xl border border-danger/25 bg-danger/[0.07] px-3 py-2.5 text-xs text-danger">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={History}
              title="Aucune vente sur cette période"
              description="Modifiez les filtres ou realisez une vente depuis le point de vente."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-ink-subtle">
                  <th className="px-5 py-3 font-semibold">Ticket</th>
                  <th className="px-3 py-3 font-semibold">Date</th>
                  <th className="px-3 py-3 font-semibold">Client / Table</th>
                  <th className="px-3 py-3 font-semibold">Paiement</th>
                  <th className="px-3 py-3 font-semibold">Articles</th>
                  <th className="px-3 py-3 text-right font-semibold">Total</th>
                  <th className="px-3 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((sale) => {
                  const status =
                    SALE_STATUSES[sale.status as keyof typeof SALE_STATUSES] ??
                    SALE_STATUSES.COMPLETED;
                  const methodInfo =
                    PAYMENT_METHODS[sale.paymentMethod as keyof typeof PAYMENT_METHODS] ??
                    PAYMENT_METHODS.CASH;
                  return (
                    <tr key={sale.id} className="transition hover:bg-soft/40">
                      <td className="px-5 py-3">
                        <button
                          onClick={() => setDetail(sale)}
                          className="font-mono text-xs font-semibold text-accent hover:underline"
                        >
                          {sale.receiptNumber}
                        </button>
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-muted">{sale.createdLabel}</td>
                      <td className="px-3 py-3 text-xs">
                        {sale.customerName ?? sale.tableNumber ?? "—"}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className="badge"
                          style={{
                            color: methodInfo.color,
                            background: `${methodInfo.color}1A`,
                          }}
                        >
                          {methodInfo.short}
                        </span>
                        {sale.mobileProvider && (
                          <span className="ml-1.5 text-[10px] text-ink-subtle">
                            {sale.mobileProvider}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs text-ink-muted">
                        {sale.items.reduce((sum, i) => sum + i.quantity, 0)}
                      </td>
                      <td className="px-3 py-3 text-right text-sm font-bold">
                        {formatPrice(sale.total)}
                      </td>
                      <td className="px-3 py-3">
                        <Badge color={status.color} bg={status.bg} dot>
                          {status.label}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {sale.status === "COMPLETED" ? (
                          <button
                            onClick={() => setToRefund(sale)}
                            title="Rembourser"
                            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-danger/10 hover:text-danger"
                          >
                            <RotateCcw size={15} />
                          </button>
                        ) : (
                          <span className="text-xs text-ink-subtle">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Détail d'une vente */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.receiptNumber ?? "Ticket"}
        description="Détail de la vente"
        size="sm"
      >
        {detail && (
          <div className="space-y-4">
            <div className="space-y-2 rounded-xl border border-line bg-soft/40 p-4">
              {detail.items.map((item, index) => (
                <div key={index} className="flex justify-between gap-3 text-sm">
                  <span className="min-w-0 flex-1 truncate">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="shrink-0 font-medium">
                    {formatPrice(item.quantity * item.unitPrice)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Sous-total</span>
                <span>{formatPrice(detail.subtotal)}</span>
              </div>
              {detail.discount > 0 && (
                <div className="flex justify-between text-ink-muted">
                  <span>Remise</span>
                  <span>- {formatPrice(detail.discount)}</span>
                </div>
              )}
              <div className="divider" />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-accent">{formatPrice(detail.total)}</span>
              </div>
              <div className="flex justify-between text-xs text-ink-muted">
                <span>Payé ({detail.paymentMethod === "CASH" ? "espèces" : "mobile money"})</span>
                <span>{formatPrice(detail.amountPaid)}</span>
              </div>
              {detail.change > 0 && (
                <div className="flex justify-between text-xs text-ink-muted">
                  <span>Monnaie rendue</span>
                  <span>{formatPrice(detail.change)}</span>
                </div>
              )}
            </div>
            <div className="rounded-xl bg-soft/50 p-3 text-[11px] text-ink-muted">
              {formatPrice(detail.total)} · {detail.cashierName} ·{" "}
              {ORDER_TYPES[detail.type as keyof typeof ORDER_TYPES] ?? detail.type}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(toRefund)}
        onClose={() => setToRefund(null)}
        onConfirm={confirmRefund}
        title="Rembourser cette vente ?"
        description={`Le ticket ${toRefund?.receiptNumber ?? ""} sera marqué comme remboursé. Les articles concernés seront remis en stock.`}
        confirmLabel={pending ? "Remboursement…" : "Rembourser"}
        loading={pending}
      />
    </div>
  );
}
