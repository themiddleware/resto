"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <AlertTriangle size={30} />
      </div>
      <h1 className="text-2xl font-bold">Une erreur est survenue</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        Une erreur inattendue s'est produite. Veuillez réessayer.
      </p>
      <button onClick={reset} className="btn-accent mt-8">
        <RefreshCw size={16} /> Réessayer
      </button>
    </div>
  );
}
