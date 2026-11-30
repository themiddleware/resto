import Link from "next/link";
import { UtensilsCrossed, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <UtensilsCrossed size={30} />
      </div>
      <p className="text-6xl font-bold text-accent">404</p>
      <h1 className="mt-3 text-2xl font-bold">Page introuvable</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        La page que vous cherchez n'existe pas ou n'est plus disponible.
      </p>
      <Link href="/" className="btn-accent mt-8">
        <ArrowLeft size={16} /> Retour à l'accueil
      </Link>
    </div>
  );
}
