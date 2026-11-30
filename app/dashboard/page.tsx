import Link from "next/link";
import {
  ArrowUpRight,
  ReceiptText,
  Banknote,
  QrCode,
  Boxes,
  UtensilsCrossed,
  UsersRound,
  TrendingUp,
  AlertTriangle,
  Plus,
  ExternalLink,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatPrice, formatDate } from "@/lib/utils";
import { ORDER_STATUSES, TABLE_STATUSES } from "@/lib/constants";
import { Badge, Card, CardBody, EmptyState, PageHeader, StatCard } from "@/components/ui";

export const metadata = { title: "Vue d'ensemble" };

export default async function OverviewPage() {
  const user = await requireUser();
  const rid = user.restaurantId;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [orders, tables, stock, menuCount, staffCount] = await Promise.all([
    prisma.order.findMany({
      where: { restaurantId: rid },
      include: { table: true, items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.diningTable.findMany({ where: { restaurantId: rid }, orderBy: { number: "asc" } }),
    prisma.stockItem.findMany({ where: { restaurantId: rid }, orderBy: { quantity: "asc" } }),
    prisma.menuItem.count({ where: { restaurantId: rid } }),
    prisma.user.count({ where: { restaurantId: rid } }),
  ]);

  const validOrders = orders.filter((o) => o.status !== "CANCELLED");
  const todayRevenue = validOrders
    .filter((o) => new Date(o.createdAt) >= startOfToday)
    .reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter((o) => !["PAID", "CANCELLED"].includes(o.status));
  const occupied = tables.filter((t) => t.status === "OCCUPIED").length;
  const lowStock = stock.filter((s) => s.quantity <= s.minQuantity);
  const avgTicket = validOrders.length
    ? Math.round(validOrders.reduce((s, o) => s + o.total, 0) / validOrders.length)
    : 0;

  // Top articles
  const itemCounts = new Map<string, number>();
  orders.forEach((o) =>
    o.items.forEach((i) => itemCounts.set(i.name, (itemCounts.get(i.name) ?? 0) + i.quantity))
  );
  const topItems = [...itemCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxTop = Math.max(1, ...topItems.map(([, n]) => n));

  // Revenu 7 jours
  const last7 = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const total = validOrders
      .filter((o) => new Date(o.createdAt) >= d && new Date(o.createdAt) < next)
      .reduce((s, o) => s + o.total, 0);
    return { label: new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(d).slice(0, 3), total };
  });
  const maxRevenue = Math.max(1, ...last7.map((d) => d.total));

  const todayLabel = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const firstName = user.name.split(" ")[0];

  return (
    <div>
      <PageHeader
        title={`Bonjour, ${firstName} `}
        description={`${todayLabel.charAt(0).toUpperCase() + todayLabel.slice(1)} — voici ce qui se passe dans ${user.restaurant.name}.`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/caisse" className="btn-ghost">
              <Banknote size={16} /> Caisse
            </Link>
            <Link href="/dashboard/orders" className="btn-ghost">
              <ReceiptText size={16} /> Commandes
            </Link>
            <Link href="/dashboard/orders?new=1" className="btn-accent">
              <Plus size={16} /> Nouvelle commande
            </Link>
          </div>
        }
      />

      {/* Statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Chiffre d'affaires du jour" value={formatPrice(todayRevenue)} icon={TrendingUp} hint="Commandes non annulées" />
        <StatCard label="Commandes en cours" value={activeOrders.length} icon={ReceiptText} tone="info" hint="À préparer, prêtes ou servies" />
        <StatCard label="Tables occupées" value={`${occupied}/${tables.length}`} icon={QrCode} tone="success" hint={`${menuCount} articles à la carte`} />
        <StatCard label="Alertes stock" value={lowStock.length} icon={AlertTriangle} tone="danger" hint={`${stock.length} références suivies`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Commandes récentes */}
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h3 className="section-title">Commandes récentes</h3>
              <p className="mt-0.5 text-xs text-ink-subtle">Suivi en temps réel de votre salle</p>
            </div>
            <Link href="/dashboard/orders" className="flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-light">
              Tout voir <ArrowUpRight size={14} />
            </Link>
          </div>
          <CardBody className="p-0">
            {orders.length === 0 ? (
              <div className="p-5">
                <EmptyState icon={ReceiptText} title="Aucune commande" description="Les nouvelles commandes apparaîtront ici." />
              </div>
            ) : (
              <div className="divide-y divide-line">
                {orders.slice(0, 6).map((order) => {
                  const meta = ORDER_STATUSES[order.status as keyof typeof ORDER_STATUSES] ?? ORDER_STATUSES.PENDING;
                  return (
                    <div key={order.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-soft/60">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-xs font-bold text-accent">
                        {order.table?.number ?? "—"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {order.customerName ?? `Commande ${order.type}`}
                        </p>
                        <p className="text-xs text-ink-subtle">
                          {order.items.length} article{order.items.length > 1 ? "s" : ""} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <Badge color={meta.color} bg={meta.bg} dot>{meta.label}</Badge>
                      <span className="w-24 text-right text-sm font-semibold">{formatPrice(order.total)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Colonne droite */}
        <div className="space-y-6">
          <Card>
            <div className="border-b border-line px-5 py-4">
              <h3 className="section-title">Activité de la semaine</h3>
              <p className="mt-0.5 text-xs text-ink-subtle">Chiffre d'affaires par jour</p>
            </div>
            <CardBody>
              <div className="flex h-32 items-end gap-2">
                {last7.map((d, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-2">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-accent/30 to-accent transition-all"
                      style={{ height: `${Math.max(6, (d.total / maxRevenue) * 100)}%` }}
                      title={formatPrice(d.total)}
                    />
                    <span className="text-[10px] text-ink-subtle">{d.label}</span>
                  </div>
                ))}
              </div>
              <div className="divider my-4" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Panier moyen</span>
                <span className="font-semibold text-ink">{formatPrice(avgTicket)}</span>
              </div>
            </CardBody>
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h3 className="section-title">Stock à surveiller</h3>
              <Link href="/dashboard/stock" className="text-xs font-semibold text-accent">Gérer</Link>
            </div>
            <CardBody className="space-y-3">
              {lowStock.length === 0 ? (
                <p className="text-sm text-ink-muted">Tous les niveaux sont bons </p>
              ) : (
                lowStock.slice(0, 4).map((s) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-danger/10 text-danger">
                      <Boxes size={15} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.name}</p>
                      <p className="text-[11px] text-ink-subtle">Seuil : {s.minQuantity} {s.unit}</p>
                    </div>
                    <Badge color="#EF4444">{s.quantity} {s.unit}</Badge>
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Bas de page */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <div className="border-b border-line px-5 py-4">
            <h3 className="section-title">Articles les plus commandés</h3>
          </div>
          <CardBody className="space-y-4">
            {topItems.length === 0 ? (
              <p className="text-sm text-ink-muted">Pas encore de données.</p>
            ) : (
              topItems.map(([name, count], i) => (
                <div key={name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-ink-muted">
                      <span className="text-accent">0{i + 1}</span> {name}
                    </span>
                    <span className="font-semibold">{count}x</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-soft">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(count / maxTop) * 100}%` }} />
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <div className="border-b border-line px-5 py-4">
            <h3 className="section-title">Votre établissement en un coup d'œil</h3>
          </div>
          <CardBody>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: UtensilsCrossed, label: "Articles carte", value: menuCount },
                { icon: UsersRound, label: "Équipe", value: staffCount },
                { icon: QrCode, label: "Tables", value: tables.length },
                { icon: ReceiptText, label: "Commandes totales", value: orders.length },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-line bg-soft/60 p-4">
                  <s.icon size={17} className="mb-3 text-accent" />
                  <p className="text-xl font-bold">{s.value}</p>
                  <p className="text-xs text-ink-subtle">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/[0.06] p-3 text-xs text-accent">
              <ExternalLink size={14} />
              <span>Votre site public est {user.restaurant.published ? "en ligne" : "hors ligne"} · </span>
              <Link href={`/m/${user.restaurant.slug}`} target="_blank" className="font-semibold underline">
                /m/{user.restaurant.slug}
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
