import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/ui";
import { CaisseTabs } from "@/components/caisse/tabs";
import { SalesHistory } from "@/components/caisse/sales-history";
import type { SaleRow } from "@/components/caisse/types";

export const metadata = { title: "Ventes & rapports" };

function localKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default async function SalesPage() {
  const user = await requireUser();
  const restaurantId = user.restaurantId;

  const [sales, sessions, sessionTotals] = await Promise.all([
    prisma.sale.findMany({
      where: { restaurantId },
      include: { items: true, order: { include: { table: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
    prisma.cashSession.findMany({
      where: { restaurantId, closedAt: { not: null } },
      orderBy: { closedAt: "desc" },
      take: 8,
    }),
    prisma.sale.groupBy({
      by: ["sessionId"],
      where: { restaurantId, status: "COMPLETED", sessionId: { not: null } },
      _sum: { total: true },
    }),
  ]);

  const totalsBySession = new Map(
    sessionTotals.map((row) => [row.sessionId, row._sum.total ?? 0])
  );

  const rows: SaleRow[] = sales.map((sale) => ({
    id: sale.id,
    receiptNumber: sale.receiptNumber,
    createdLabel: formatDate(sale.createdAt),
    dateKey: localKey(sale.createdAt),
    customerName: sale.customerName,
    type: sale.type,
    paymentMethod: sale.paymentMethod,
    mobileProvider: sale.mobileProvider,
    status: sale.status,
    subtotal: sale.subtotal,
    discount: sale.discount,
    total: sale.total,
    amountPaid: sale.amountPaid,
    change: sale.change,
    cashierName: sale.cashierName,
    notes: sale.notes,
    tableNumber: sale.order?.table?.number ?? null,
    items: sale.items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    })),
  }));

  const sessionRows = sessions.map((session) => ({
    id: session.id,
    openedLabel: formatDate(session.openedAt),
    closedLabel: session.closedAt ? formatDate(session.closedAt) : "—",
    openingFloat: session.openingFloat,
    totalSales: totalsBySession.get(session.id) ?? 0,
    closingAmount: session.closingAmount ?? 0,
    cashierName: session.cashierName,
    notes: session.notes,
  }));

  return (
    <div>
      <PageHeader
        title="Ventes & rapports"
        description="Historique des encaissements, ventilation par mode de paiement et clôtures de caisse."
        action={<CaisseTabs active="sales" />}
      />
      <SalesHistory sales={rows} sessions={sessionRows} />
    </div>
  );
}
