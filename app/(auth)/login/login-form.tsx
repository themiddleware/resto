"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAction } from "@/app/actions/auth";
import { initialState } from "@/app/actions/types";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="space-y-5">
      {state.error && (
        <div className="rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.error}
        </div>
      )}

      <div>
        <label className="label" htmlFor="email">Adresse email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue="owner@cedre.rest"
          placeholder="vous@restaurant.com"
          className="input"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="label mb-0" htmlFor="password">Mot de passe</label>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          defaultValue="password123"
          placeholder="••••••••"
          className="input"
        />
      </div>

      <button type="submit" disabled={pending} className="btn-accent w-full py-3">
        {pending ? <Loader2 size={18} className="animate-spin" /> : null}
        {pending ? "Connexion..." : "Se connecter"}
      </button>

      <div className="rounded-xl border border-line bg-soft/60 p-3 text-center text-xs text-ink-subtle">
        Compte démo : <span className="text-ink-muted">owner@cedre.rest</span> /{" "}
        <span className="text-ink-muted">password123</span>
      </div>
    </form>
  );
}
