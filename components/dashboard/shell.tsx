"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ReceiptText,
  Banknote,
  QrCode,
  BookOpen,
  Boxes,
  UsersRound,
  Globe2,
  Settings2,
  Menu,
  X,
  ExternalLink,
  LogOut,
  UtensilsCrossed,
  ChevronRight,
  Bell,
} from "lucide-react";
import { NAV_ITEMS, ROLES } from "@/lib/constants";
import type { CurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CONNECTION_EVENT } from "@/components/pwa/offline-bootstrap";
import { QUEUE_EVENT, readQueue } from "@/lib/offline-queue";

const icons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  LayoutDashboard,
  ReceiptText,
  Banknote,
  QrCode,
  BookOpen,
  Boxes,
  UsersRound,
  Globe2,
  Settings2,
};

export function DashboardShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const onConnection = (event: Event) => {
      setOnline((event as CustomEvent).detail?.online ?? navigator.onLine);
    };
    const onQueue = (event: Event) => {
      setPending((event as CustomEvent).detail?.pending ?? 0);
    };
    window.addEventListener(CONNECTION_EVENT, onConnection);
    window.addEventListener(QUEUE_EVENT, onQueue);
    setOnline(navigator.onLine);
    setPending(readQueue().length);
    return () => {
      window.removeEventListener(CONNECTION_EVENT, onConnection);
      window.removeEventListener(QUEUE_EVENT, onQueue);
    };
  }, []);

  const currentLabel =
    NAV_ITEMS.find((item) => item.href === pathname)?.label ?? "Tableau de bord";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center gap-3 border-b border-line px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-onaccent">
          <UtensilsCrossed size={19} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight">Restaurateur</p>
          <p className="truncate text-[10px] uppercase tracking-[0.18em] text-accent">Suite professionnelle</p>
        </div>
        <button onClick={() => setOpen(false)} className="ml-auto text-ink-muted lg:hidden">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {(["principal", "gestion"] as const).map((group) => (
          <div key={group} className="mb-6">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-subtle">
              {group === "principal" ? "Exploitation" : "Administration"}
            </p>
            <div className="space-y-1">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = icons[item.icon];
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                      active
                        ? "bg-accent/10 text-accent shadow-[inset_2px_0_0_rgb(var(--accent))]"
                        : "text-ink-muted hover:bg-soft hover:text-ink"
                    )}
                  >
                    <Icon size={18} className={active ? "text-accent" : "text-ink-subtle group-hover:text-ink"} />
                    {item.label}
                    {active && <ChevronRight size={14} className="ml-auto" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        {user.restaurant.published && (
          <Link
            href={`/m/${user.restaurant.slug}`}
            target="_blank"
            className="mb-2 flex items-center justify-between rounded-xl border border-accent/20 bg-accent/[0.07] px-3 py-2.5 text-xs font-medium text-accent transition hover:bg-accent/15"
          >
            <span className="flex items-center gap-2">
              <ExternalLink size={14} /> Voir mon site public
            </span>
            <ChevronRight size={14} />
          </Link>
        )}
        <div className="flex items-center gap-3 rounded-xl bg-soft p-2.5">
          <Avatar name={user.name} color={user.avatarColor} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">{user.name}</p>
            <p className="truncate text-[11px] text-ink-subtle">
              {ROLES[user.role as keyof typeof ROLES]?.label ?? user.role}
            </p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              title="Se déconnecter"
              className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-danger/10 hover:text-danger"
            >
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-line bg-surface/40 lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-overlay/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-[270px] animate-fade-in border-r border-line-strong bg-surface">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-4 border-b border-line bg-canvas/85 px-5 backdrop-blur-xl md:px-8">
          <button onClick={() => setOpen(true)} className="text-ink-muted lg:hidden">
            <Menu size={22} />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[11px] uppercase tracking-wider text-ink-subtle">
              {user.restaurant.name}
            </p>
            <h2 className="truncate text-[1rem] font-semibold">{currentLabel}</h2>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div
              className={cn(
                "hidden items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:flex",
                online
                  ? "border-line bg-soft text-ink-muted"
                  : "border-danger/30 bg-danger/10 text-danger"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  online ? "animate-pulse bg-success" : "bg-danger"
                )}
              />
              {!online
                ? "Hors connexion"
                : pending > 0
                  ? `${pending} commande${pending > 1 ? "s" : ""} à synchroniser`
                  : "Système opérationnel"}
            </div>
            <button className="relative rounded-xl border border-line bg-soft p-2.5 text-ink-muted transition hover:text-ink">
              <Bell size={17} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
            </button>
            <ThemeToggle />
            <Avatar name={user.name} color={user.avatarColor} size={36} />
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
