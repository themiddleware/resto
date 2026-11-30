"use client";

import { useState, useTransition } from "react";
import { Check, Save } from "lucide-react";
import { Field, Spinner } from "@/components/ui";
import { updateRestaurantProfile } from "@/app/actions/website";

export type ProfileData = {
  name: string;
  email: string;
  phone: string;
  address: string;
  description: string;
};

export function ProfileForm({ initial }: { initial: ProfileData }) {
  const [form, setForm] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function set(key: keyof ProfileData, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit() {
    setMessage(null);
    startTransition(async () => {
      const res = await updateRestaurantProfile(form);
      setMessage(res.ok ? "Modifications enregistrées." : "Une erreur est survenue.");
      setTimeout(() => setMessage(null), 3000);
    });
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      className="space-y-4"
    >
      <Field label="Nom du restaurant">
        <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email de contact">
          <input className="input" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Téléphone">
          <input className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+221 77 000 00 00" />
        </Field>
      </div>
      <Field label="Adresse">
        <input className="input" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Adresse de l'établissement" />
      </Field>
      <Field label="Description">
        <textarea className="input min-h-[90px] resize-y" value={form.description} onChange={(e) => set("description", e.target.value)} />
      </Field>

      {message && (
        <p className={`text-sm ${message.includes("enregistrées") ? "text-success" : "text-danger"}`}>
          {message}
        </p>
      )}

      <div className="flex justify-end border-t border-line pt-4">
        <button type="submit" className="btn-accent" disabled={pending}>
          {pending ? <Spinner size={16} /> : <Save size={16} />}
          {pending ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
