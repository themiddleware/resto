"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { registerAction } from "@/app/actions/auth";
import { initialState } from "@/app/actions/types";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div className="rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Votre nom</label>
          <input id="name" name="name" required placeholder="Amadou Diallo" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="restaurant">Nom du restaurant</label>
          <input id="restaurant" name="restaurant" required placeholder="Le Cèdre" className="input" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="email">Adresse email</label>
        <input id="email" name="email" type="email" required placeholder="vous@restaurant.com" className="input" />
      </div>

      <div>
        <label className="label" htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" required minLength={6} placeholder="6 caractères minimum" className="input" />
      </div>

      <button type="submit" disabled={pending} className="btn-accent w-full py-3">
        {pending ? <Loader2 size={18} className="animate-spin" /> : null}
        {pending ? "Création en cours..." : "Créer mon espace gratuitement"}
      </button>

      <p className="text-center text-xs leading-relaxed text-ink-subtle">
        6 tables et 4 catégories de carte sont créées automatiquement pour vous.
      </p>
    </form>
  );
}
