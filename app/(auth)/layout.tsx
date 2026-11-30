import Link from "next/link";
import { QrCode, UtensilsCrossed, ShieldCheck, BarChart3, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panneau branding */}
      <div className="pattern-grid relative hidden overflow-hidden border-r border-line bg-canvas lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="glow-orb absolute -left-32 top-1/4 h-[500px] w-[500px]" />
        <div className="glow-orb absolute -right-40 bottom-0 h-[400px] w-[400px]" />

        <Link href="/" className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-onaccent">
            <UtensilsCrossed size={22} />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight">Restaurateur</span>
            <span className="block text-[11px] uppercase tracking-[0.2em] text-accent">Suite complète</span>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-xs text-accent">
            <Sparkles size={14} /> La gestion de restaurant, repensée.
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Tout votre restaurant,{" "}
            <span className="text-accent">dans une seule suite.</span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted">
            Commandes par table, carte digitale avec QR codes, personnel, stocks et votre propre
            site web premium. Gérez tout, depuis n'importe où.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3">
            {[
              { icon: QrCode, label: "Menus QR codes" },
              { icon: UtensilsCrossed, label: "Commandes & tables" },
              { icon: ShieldCheck, label: "Personnel & rôles" },
              { icon: BarChart3, label: "Stocks & analyses" },
            ].map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-3 rounded-xl border border-line bg-soft px-4 py-3"
              >
                <f.icon size={18} className="text-accent" />
                <span className="text-sm text-ink/90">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-ink-subtle">
          © {new Date().getFullYear()} Restaurateur. Conçu pour les professionnels de la restauration.
        </p>
      </div>

      {/* Formulaire */}
      <div className="relative flex items-center justify-center bg-canvas p-6 sm:p-10">
        <div className="absolute right-5 top-5">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
