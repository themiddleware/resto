import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { StaffBoard, type StaffMember } from "@/components/staff/staff-board";

export const metadata = { title: "Personnel" };

export default async function StaffPage() {
  const user = await requireUser();

  const [users, orderCounts] = await Promise.all([
    prisma.user.findMany({
      where: { restaurantId: user.restaurantId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.order.groupBy({
      by: ["serverId"],
      where: { restaurantId: user.restaurantId, serverId: { not: null } },
      _count: { _all: true },
    }),
  ]);

  const counts = new Map(orderCounts.map((o) => [o.serverId, o._count._all]));

  const members: StaffMember[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatarColor: u.avatarColor,
    active: u.active,
    ordersCount: counts.get(u.id) ?? 0,
    joinedLabel: `Depuis ${new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(u.createdAt)}`,
    isSelf: u.id === user.id,
  }));

  return <StaffBoard members={members} />;
}
