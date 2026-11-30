import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Check, Clock3, ChefHat, UtensilsCrossed, CreditCard, XCircle, ReceiptText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings, brandTriple } from "@/lib/site-settings";
import { formatPrice, formatDate } from "@/lib/utils";
import { ORDER_STATUS_FLOW, ORDER_STATUSES } from "@/lib/constants";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata: Metadata = { title: "Suivi de commande" };

const statusIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  PENDING: Clock3,
  PREPARING: ChefHat,
  READY: UtensilsCrossed,
  SERVED: UtensilsCrossed,
  PAID: CreditCard,
  CANCELLED: XCircle,
};

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      table: true,
      restaurant: true,
    },
  });

  if (!order) notFound();

  const settings = getSiteSettings(order.restaurant.siteSettings);
  const brand = brandTriple(settings);
  const accent = "rgb(var(--brand))";
  const meta = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES] ?? ORDER_STATUSES.PENDING;
  const currentIndex = ORDER_STATUS_FLOW.indexOf(order.status as (typeof ORDER_STATUS_FLOW)[number]);
  const cancelled = order.status === "CANCELLED";

  return (
    <div className="relative min-h-screen bg-canvas px-5 py-10" style={{ "--brand": brand } as React.CSSProperties}>
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-onaccent font-bold" style={{ background: "rgb(var(--brand))" }}>
            {order.restaurant.name.charAt(0)}
          </div>
          <p className="text-xs uppercase tracking-[0.2em]" style={{ color: "rgb(var(--brand))" }}>{order.restaurant.name}</p>
          <h1 className="mt-2 text-2xl font-bold">Suivi de commande</h1>
          <p className="mt-1 text-xs text-ink-subtle">Référence #{id.slice(-8).toUpperCase()} · {formatDate(order.createdAt)}</p>
        </div>

        <div className="card p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-ink-subtle">Table</p>
              <p className="text-lg font-bold">{order.table?.number ?? "—"}</p>
            </div>
            <span className="badge text-sm" style={{ color: meta.color, background: meta.bg }}>
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: meta.color }} />
              {meta.label}
            </span>
          </div>

          {cancelled ? (
            <div className="rounded-xl border border-danger/25 bg-danger/10 p-5 text-center text-sm text-danger">
              Cette commande a été annulée.
            </div>
          ) : (
            <div className="relative space-y-0">
              {ORDER_STATUS_FLOW.map((status, i) => {
                const s = ORDER_STATUSES[status];
                const Icon = statusIcons[status] ?? Check;
                const done = i <= currentIndex;
                const isCurrent = i === currentIndex;
                return (
                  <div key={status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition"
                        style={{
                          borderColor: done ? accent : "rgb(var(--border-strong))",
                          background: done ? "rgb(var(--brand) / 0.1)" : "transparent",
                          color: done ? accent : "rgb(var(--text-tertiary))",
                        }}
                      >
                        <Icon size={17} />
                      </div>
                      {i < ORDER_STATUS_FLOW.length - 1 && (
                        <div className="my-1 w-0.5 flex-1" style={{ background: i < currentIndex ? accent : "rgb(var(--border-strong))", minHeight: 28 }} />
                      )}
                    </div>
                    <div className="pb-6 pt-2">
                      <p className={`text-sm font-semibold ${done ? "text-ink" : "text-ink-subtle"}`}>{s.label}</p>
                      {isCurrent && <p className="mt-0.5 text-xs" style={{ color: "rgb(var(--brand))" }}>En cours</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="divider my-2" />

          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <ReceiptText size={14} /> Détail
            </p>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-ink-muted"><span className="mr-1 font-semibold" style={{ color: "rgb(var(--brand))" }}>{item.quantity}×</span> {item.name}</span>
                  <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="divider my-4" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span style={{ color: "rgb(var(--brand))" }}>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          {order.table && (
            <Link href={`/menu/${order.table.code}`} className="btn-ghost !text-xs">
              Retour à la carte
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
