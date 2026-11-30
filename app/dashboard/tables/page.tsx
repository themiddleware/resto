import { headers } from "next/headers";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { TablesBoard, type TableCardData } from "@/components/tables/tables-board";

export const metadata = { title: "Tables & QR codes" };

export default async function TablesPage() {
  const user = await requireUser();
  const tables = await prisma.diningTable.findMany({
    where: { restaurantId: user.restaurantId },
    orderBy: { number: "asc" },
  });

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocol = h.get("x-forwarded-proto") ?? "http";
  const origin = `${protocol}://${host}`;

  const cards: TableCardData[] = await Promise.all(
    tables.map(async (t) => {
      const qrUrl = `${origin}/menu/${t.code}`;
      const qrDataUrl = await QRCode.toDataURL(qrUrl, {
        margin: 1,
        width: 260,
        color: { dark: "#14110E", light: "#FFFFFF" },
        errorCorrectionLevel: "M",
      });
      return {
        id: t.id,
        number: t.number,
        seats: t.seats,
        status: t.status,
        location: t.location,
        code: t.code,
        qrUrl,
        qrDataUrl,
      };
    })
  );

  return <TablesBoard tables={cards} />;
}
