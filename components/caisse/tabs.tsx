import Link from "next/link";
import { Banknote, History } from "lucide-react";
import { cn } from "@/lib/utils";

export function CaisseTabs({ active }: { active: "pos" | "sales" }) {
  const tabs = [
    { key: "pos" as const, href: "/dashboard/caisse", label: "Point de vente", icon: Banknote },
    { key: "sales" as const, href: "/dashboard/caisse/ventes", label: "Ventes & rapports", icon: History },
  ];

  return (
    <div className="inline-flex rounded-xl border border-line bg-soft/60 p-1">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all",
              isActive
                ? "bg-surface text-accent shadow-sm"
                : "text-ink-muted hover:text-ink"
            )}
          >
            <Icon size={15} /> {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
