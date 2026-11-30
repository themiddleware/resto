import Link from "next/link";
import { ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

/** Nouvelle identité Yukihira : un chapeau de cuisinier dans un carré accentué. */
export function BrandMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl bg-accent text-onaccent shadow-sm",
        className
      )}
      style={{ width: size, height: size }}
    >
      <ChefHat size={Math.round(size * 0.55)} strokeWidth={2.1} aria-hidden />
    </div>
  );
}

export function Brand({
  size = 40,
  href = "/",
  compact = false,
  subtitle = "Suite complète",
  className,
}: {
  size?: number;
  href?: string;
  compact?: boolean;
  subtitle?: string;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-3", className)}>
      <BrandMark size={size} />
      {!compact && (
        <div className="min-w-0">
          <span className="block font-display text-lg font-bold leading-tight tracking-tight">
            Yukihira
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            {subtitle}
          </span>
        </div>
      )}
    </Link>
  );
}
