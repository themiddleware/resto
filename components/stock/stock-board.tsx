"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Boxes,
  AlertTriangle,
  PackageCheck,
  TrendingDown,
  Search,
  Minus,
  Check,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Badge, Card, EmptyState, Field, PageHeader, Progress, Spinner, StatCard } from "@/components/ui";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import {
  createStockItem,
  updateStockItem,
  adjustStock,
  deleteStockItem,
} from "@/app/actions/stock";

export type StockRow = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  cost: number;
  linkedItems: number;
};

export function StockBoard({ rows }: { rows: StockRow[] }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<StockRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<StockRow | null>(null);
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  const visible = useMemo(
    () => rows.filter((r) => r.name.toLowerCase().includes(search.toLowerCase())),
    [rows, search]
  );

  const low = rows.filter((r) => r.quantity <= r.minQuantity && r.quantity > 0);
  const out = rows.filter((r) => r.quantity <= 0);
  const totalValue = rows.reduce((s, r) => s + r.quantity * r.cost, 0);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function adjust(row: StockRow, delta: number) {
    startTransition(async () => {
      await adjustStock(row.id, delta);
      flash(`${row.name} : ${delta > 0 ? "+" : ""}${delta} ${row.unit}`);
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      await deleteStockItem(deleting.id);
      setDeleting(null);
      flash("Référence supprimée.");
    });
  }

  return (
    <div>
      <PageHeader
        title="Gestion du stock"
        description="Suivez vos ingrédients, recevez des alertes et décrémentez automatiquement lors des commandes."
        action={
          <button className="btn-accent" onClick={() => setEditing("new")}>
            <Plus size={16} /> Nouvelle référence
          </button>
        }
      />

      {toast && (
        <div className="mb-5 animate-fade-in rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">✓ {toast}</div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Références" value={rows.length} icon={Boxes} />
        <StatCard label="Stock faible" value={low.length} icon={TrendingDown} tone="accent" />
        <StatCard label="Ruptures" value={out.length} icon={AlertTriangle} tone="danger" />
        <StatCard label="Valeur du stock" value={formatPrice(totalValue)} icon={PackageCheck} tone="success" />
      </div>

      {(low.length > 0 || out.length > 0) && (
        <Card className="mb-6 border-accent/20 bg-accent/[0.04] p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="text-sm font-semibold text-accent">
                {out.length + low.length} référence(s) à surveiller
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {[...out, ...low].slice(0, 5).map((r) => r.name).join(", ")}
                {out.length + low.length > 5 ? "…" : ""}
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h3 className="section-title">Inventaire</h3>
            <p className="mt-0.5 text-xs text-ink-subtle">{rows.length} ingrédient(s) suivi(s)</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
            <input className="input !pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher..." />
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={Boxes} title="Aucune référence" description="Ajoutez vos ingrédients pour suivre les niveaux de stock." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-ink-subtle">
                  <th className="px-5 py-3 font-medium">Ingrédient</th>
                  <th className="px-5 py-3 font-medium">Quantité</th>
                  <th className="px-5 py-3 font-medium">Niveau</th>
                  <th className="px-5 py-3 font-medium">Coût unité</th>
                  <th className="px-5 py-3 font-medium">Valeur</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((row) => {
                  const status = row.quantity <= 0 ? "out" : row.quantity <= row.minQuantity ? "low" : "ok";
                  const color = status === "out" ? "#EF4444" : status === "low" ? "#F59E0B" : "#10B981";
                  const pct = row.minQuantity > 0 ? (row.quantity / (row.minQuantity * 3)) * 100 : 100;
                  return (
                    <tr key={row.id} className="transition hover:bg-soft/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${color}15`, color }}>
                            <Boxes size={16} />
                          </div>
                          <div>
                            <p className="font-medium">{row.name}</p>
                            <p className="text-[11px] text-ink-subtle">
                              Seuil : {row.minQuantity} {row.unit}
                              {row.linkedItems > 0 && ` · ${row.linkedItems} plat(s) lié(s)`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge color={color} dot>{row.quantity} {row.unit}</Badge>
                      </td>
                      <td className="w-40 px-5 py-3.5">
                        <Progress value={pct} color={color} />
                      </td>
                      <td className="px-5 py-3.5 text-ink-muted">{formatPrice(row.cost)}</td>
                      <td className="px-5 py-3.5 font-medium">{formatPrice(row.quantity * row.cost)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <div className="flex items-center rounded-lg border border-line bg-soft/60">
                            <button onClick={() => adjust(row, -1)} disabled={pending} className="p-1.5 text-ink-subtle hover:text-danger" title="Retirer 1"><Minus size={13} /></button>
                            <button onClick={() => adjust(row, 1)} disabled={pending} className="p-1.5 text-ink-subtle hover:text-success" title="Ajouter 1"><Plus size={13} /></button>
                          </div>
                          <button onClick={() => setEditing(row)} className="rounded-lg p-1.5 text-ink-subtle hover:bg-soft hover:text-ink"><Pencil size={14} /></button>
                          <button onClick={() => setDeleting(row)} className="rounded-lg p-1.5 text-ink-subtle hover:bg-danger/10 hover:text-danger"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <StockForm
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(msg) => { setEditing(null); flash(msg); }}
        />
      )}

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Supprimer « ${deleting?.name ?? ""} » ?`}
        description="Les plats liés à cette référence ne seront plus décrémentés automatiquement."
        confirmLabel="Supprimer"
        loading={pending}
      />
    </div>
  );
}

function StockForm({
  row,
  onClose,
  onSaved,
}: {
  row: StockRow | null;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("0");
  const [unit, setUnit] = useState("pcs");
  const [minQuantity, setMinQuantity] = useState("0");
  const [cost, setCost] = useState("0");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(row?.name ?? "");
    setQuantity(row ? String(row.quantity) : "0");
    setUnit(row?.unit ?? "pcs");
    setMinQuantity(row ? String(row.minQuantity) : "0");
    setCost(row ? String(row.cost) : "0");
    setError(null);
  }, [row]);

  function submit() {
    if (!name.trim()) return setError("Le nom est requis.");
    const payload = {
      name,
      quantity: Number(quantity),
      unit,
      minQuantity: Number(minQuantity),
      cost: Number(cost),
    };
    startTransition(async () => {
      const res = row ? await updateStockItem({ id: row.id, ...payload }) : await createStockItem(payload);
      if (res.ok) onSaved(row ? "Référence modifiée." : "Référence ajoutée.");
      else setError(res.error ?? "Erreur.");
    });
  }

  return (
    <Modal open onClose={onClose} title={row ? `Modifier « ${row.name} »` : "Nouvelle référence stock"} size="sm">
      <div className="space-y-4">
        <Field label="Nom de l'ingrédient">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Riz" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Quantité actuelle">
            <input className="input" type="number" step="0.1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </Field>
          <Field label="Unité">
            <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
              {["pcs", "kg", "g", "L", "ml", "boîte", "sachet"].map((u) => <option key={u}>{u}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Seuil d'alerte">
            <input className="input" type="number" step="0.1" value={minQuantity} onChange={(e) => setMinQuantity(e.target.value)} />
          </Field>
          <Field label="Coût unitaire (FCFA)">
            <input className="input" type="number" step="0.1" value={cost} onChange={(e) => setCost(e.target.value)} />
          </Field>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-line pt-4">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-accent" onClick={submit} disabled={pending}>
            {pending ? <Spinner size={16} /> : <Check size={16} />} Enregistrer
          </button>
        </div>
      </div>
    </Modal>
  );
}
