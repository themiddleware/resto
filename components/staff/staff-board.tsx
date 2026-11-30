"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  UsersRound,
  UserCheck,
  UserX,
  ReceiptText,
  ShieldCheck,
  Check,
  Mail,
} from "lucide-react";
import { ROLES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar, Badge, Card, EmptyState, Field, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { createStaff, updateStaff, toggleStaffActive, deleteStaff } from "@/app/actions/staff";

export type StaffMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor: string;
  active: boolean;
  ordersCount: number;
  joinedLabel: string;
  isSelf: boolean;
};

const COLORS = ["#B93C0B", "#D4453F", "#3E7BD6", "#12A37A", "#8B5CF6", "#EC4899", "#B4793A"];

export function StaffBoard({ members }: { members: StaffMember[] }) {
  const [editing, setEditing] = useState<StaffMember | "new" | null>(null);
  const [deleting, setDeleting] = useState<StaffMember | null>(null);
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeCount = useMemo(() => members.filter((m) => m.active).length, [members]);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function toggle(member: StaffMember) {
    setError(null);
    startTransition(async () => {
      const res = await toggleStaffActive(member.id);
      if (res.ok) flash(`${member.name} ${member.active ? "désactivé" : "activé"}.`);
      else setError(res.error ?? "Erreur.");
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      const res = await deleteStaff(deleting.id);
      if (res.ok) flash(`${deleting.name} retiré de l'équipe.`);
      else setError(res.error ?? "Erreur.");
      setDeleting(null);
    });
  }

  return (
    <div>
      <PageHeader
        title="Personnel"
        description="Gérez votre équipe, ses accès et suivez la contribution de chacun."
        action={
          <button className="btn-accent" onClick={() => setEditing("new")}>
            <Plus size={16} /> Inviter un membre
          </button>
        }
      />

      {toast && <div className="mb-5 animate-fade-in rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">✓ {toast}</div>}
      {error && <div className="mb-5 rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Membres" value={members.length} icon={UsersRound} />
        <StatCard label="Actifs" value={activeCount} icon={UserCheck} tone="success" />
        <StatCard label="Rôles configurés" value={new Set(members.map((m) => m.role)).size} icon={ShieldCheck} tone="info" />
      </div>

      <div className="mb-5 rounded-xl border border-line bg-soft/60 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">Rôles & permissions</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(ROLES).map(([key, role]) => (
            <div key={key} className="rounded-lg border border-line bg-canvas/40 p-2.5">
              <p className="text-xs font-semibold" style={{ color: role.color }}>{role.label}</p>
              <p className="mt-1 text-[10px] leading-snug text-ink-subtle">{role.description}</p>
            </div>
          ))}
        </div>
      </div>

      {members.length === 0 ? (
        <EmptyState icon={UsersRound} title="Aucun membre" description="Invitez votre équipe pour répartir les tâches." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((m) => {
            const role = ROLES[m.role as keyof typeof ROLES] ?? ROLES.WAITER;
            return (
              <Card key={m.id} hover className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={m.name} color={m.avatarColor} size={46} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{m.name}</p>
                      <p className="truncate text-xs text-ink-subtle">{m.joinedLabel}</p>
                    </div>
                  </div>
                  <Badge color={role.color}>{role.label}</Badge>
                </div>

                <div className="mt-4 space-y-2 text-xs text-ink-muted">
                  <p className="flex items-center gap-2 truncate"><Mail size={13} className="text-ink-subtle" /> {m.email}</p>
                  <p className="flex items-center gap-2"><ReceiptText size={13} className="text-ink-subtle" /> {m.ordersCount} commande(s) traitée(s)</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                  <button
                    onClick={() => toggle(m)}
                    disabled={pending || m.isSelf}
                    className={cn("flex items-center gap-1.5 text-xs font-medium", m.active ? "text-success" : "text-ink-subtle")}
                    title={m.isSelf ? "Vous ne pouvez pas désactiver votre propre compte" : "Activer / désactiver"}
                  >
                    {m.active ? <UserCheck size={14} /> : <UserX size={14} />}
                    {m.active ? "Actif" : "Inactif"}
                  </button>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(m)} className="rounded-lg p-1.5 text-ink-subtle hover:bg-soft hover:text-ink"><Pencil size={14} /></button>
                    <button onClick={() => setDeleting(m)} disabled={m.isSelf} className="rounded-lg p-1.5 text-ink-subtle hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={14} /></button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {editing && (
        <StaffForm
          member={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); flash(msg); }}
          onError={setError}
        />
      )}

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Retirer ${deleting?.name ?? ""} ?`}
        description="Ce membre perdra l'accès à votre espace restaurant. Ses commandes resteront archivées."
        confirmLabel="Retirer"
        loading={pending}
      />
    </div>
  );
}

function StaffForm({
  member,
  onClose,
  onSaved,
  onError,
}: {
  member: StaffMember | null;
  onClose: () => void;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("WAITER");
  const [color, setColor] = useState("#3B82F6");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(member?.name ?? "");
    setEmail(member?.email ?? "");
    setPassword("");
    setRole(member?.role ?? "WAITER");
    setColor(member?.avatarColor ?? "#3B82F6");
    setError(null);
  }, [member]);

  function submit() {
    if (!name.trim() || !email.trim()) return setError("Le nom et l'email sont requis.");
    if (!member && password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");

    startTransition(async () => {
      const res = member
        ? await updateStaff({ id: member.id, name, email, role, avatarColor: color, password: password || undefined })
        : await createStaff({ name, email, password, role, avatarColor: color });
      if (res.ok) onSaved(member ? "Membre modifié." : "Membre invité.");
      else setError(res.error ?? "Erreur.");
    });
  }

  return (
    <Modal open onClose={onClose} title={member ? `Modifier ${member.name}` : "Inviter un membre"} description="Définissez son rôle et ses identifiants de connexion.">
      <div className="space-y-4">
        <Field label="Nom complet">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Prénom Nom" />
        </Field>
        <Field label="Adresse email">
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom@restaurant.com" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={member ? "Nouveau mot de passe (optionnel)" : "Mot de passe"}>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères minimum" />
          </Field>
          <Field label="Rôle">
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              {Object.entries(ROLES).map(([key, r]) => <option key={key} value={key}>{r.label}</option>)}
            </select>
          </Field>
        </div>
        <div>
          <span className="label">Couleur du profil</span>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn("h-8 w-8 rounded-lg border-2 transition", color === c ? "scale-110 border-line-strong" : "border-transparent")}
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-line pt-4">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-accent" onClick={submit} disabled={pending}>
            {pending ? <Spinner size={16} /> : <Check size={16} />}
            {member ? "Enregistrer" : "Inviter"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
