"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Plus,
  QrCode,
  Users,
  MapPin,
  Copy,
  Download,
  RefreshCw,
  Pencil,
  Trash2,
  Check,
  Armchair,
  ExternalLink,
} from "lucide-react";
import { TABLE_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge, Card, EmptyState, Field, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import {
  createTable,
  updateTable,
  deleteTable,
  setTableStatus,
  regenerateTableCode,
} from "@/app/actions/tables";

export type TableCardData = {
  id: string;
  number: string;
  seats: number;
  status: string;
  location: string | null;
  code: string;
  qrDataUrl: string;
  qrUrl: string;
};

export function TablesBoard({ tables }: { tables: TableCardData[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TableCardData | null>(null);
  const [qrTable, setQrTable] = useState<TableCardData | null>(null);
  const [deleting, setDeleting] = useState<TableCardData | null>(null);
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const counts = {
    total: tables.length,
    free: tables.filter((t) => t.status === "FREE").length,
    occupied: tables.filter((t) => t.status === "OCCUPIED").length,
    reserved: tables.filter((t) => t.status === "RESERVED").length,
  };

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function copyLink(table: TableCardData) {
    navigator.clipboard.writeText(table.qrUrl);
    setCopied(table.id);
    flash("Lien du menu copié !");
    setTimeout(() => setCopied(null), 2000);
  }

  function changeStatus(table: TableCardData, status: string) {
    startTransition(async () => {
      await setTableStatus(table.id, status);
      flash(`Table ${table.number} : ${TABLE_STATUSES[status as keyof typeof TABLE_STATUSES]?.label}`);
    });
  }

  function regenerate(table: TableCardData) {
    startTransition(async () => {
      await regenerateTableCode(table.id);
      flash("Nouveau QR code généré.");
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      await deleteTable(deleting.id);
      setDeleting(null);
      flash("Table supprimée.");
    });
  }

  return (
    <div>
      <PageHeader
        title="Tables & QR codes"
        description="Gérez votre salle et générez un menu digital accessible par QR code pour chaque table."
        action={
          <button className="btn-accent" onClick={() => { setEditing(null); setShowForm(true); }}>
            <Plus size={16} /> Ajouter une table
          </button>
        }
      />

      {toast && (
        <div className="mb-5 animate-fade-in rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">
          ✓ {toast}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tables" value={counts.total} icon={Armchair} />
        <StatCard label="Libres" value={counts.free} icon={Check} tone="success" />
        <StatCard label="Occupées" value={counts.occupied} icon={Users} tone="danger" />
        <StatCard label="Réservées" value={counts.reserved} icon={QrCode} tone="accent" />
      </div>

      {tables.length === 0 ? (
        <EmptyState
          icon={Armchair}
          title="Aucune table"
          description="Ajoutez votre première table pour générer son QR code de menu."
          action={<button className="btn-accent" onClick={() => setShowForm(true)}><Plus size={16} /> Ajouter une table</button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tables.map((table) => {
            const status = TABLE_STATUSES[table.status as keyof typeof TABLE_STATUSES] ?? TABLE_STATUSES.FREE;
            return (
              <Card key={table.id} hover className="group overflow-hidden">
                <div
                  className="relative flex items-center justify-center border-b border-line bg-soft/60 py-5"
                  style={{ background: `linear-gradient(135deg, ${status.color}0D, transparent)` }}
                >
                  <button onClick={() => setQrTable(table)} title="Agrandir le QR code">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={table.qrDataUrl} alt={`QR code ${table.number}`} className="h-28 w-28 rounded-lg bg-white p-1 transition group-hover:scale-105" />
                  </button>
                  <div className="absolute right-3 top-3">
                    <Badge color={status.color} dot>{status.label}</Badge>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold tracking-tight">{table.number}</h3>
                    <div className="flex gap-1">
                      <button onClick={() => copyLink(table)} className="rounded-lg p-1.5 text-ink-subtle hover:bg-soft hover:text-accent" title="Copier le lien">
                        {copied === table.id ? <Check size={15} className="text-success" /> : <Copy size={15} />}
                      </button>
                      <button onClick={() => setEditing(table)} className="rounded-lg p-1.5 text-ink-subtle hover:bg-soft hover:text-ink" title="Modifier">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => setDeleting(table)} className="rounded-lg p-1.5 text-ink-subtle hover:bg-danger/10 hover:text-danger" title="Supprimer">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-ink-muted">
                    <p className="flex items-center gap-2"><Users size={13} className="text-ink-subtle" /> {table.seats} places</p>
                    <p className="flex items-center gap-2"><MapPin size={13} className="text-ink-subtle" /> {table.location}</p>
                    <p className="flex items-center gap-2 truncate font-mono text-[11px] text-ink-subtle"><QrCode size={13} /> {table.code}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {Object.entries(TABLE_STATUSES).map(([key, s]) => (
                      <button
                        key={key}
                        onClick={() => changeStatus(table, key)}
                        disabled={pending || table.status === key}
                        className={cn(
                          "rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition",
                          table.status === key
                            ? "bg-softstrong text-ink"
                            : "bg-soft text-ink-subtle hover:bg-softstrong hover:text-ink"
                        )}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex gap-2 border-t border-line pt-3">
                    <a href={table.qrUrl} target="_blank" className="btn-ghost flex-1 !py-2 !text-xs">
                      <ExternalLink size={13} /> Menu
                    </a>
                    <a href={table.qrDataUrl} download={`qr-${table.number}.png`} className="btn-ghost !px-3 !py-2" title="Télécharger le QR code">
                      <Download size={14} />
                    </a>
                    <button onClick={() => regenerate(table)} disabled={pending} className="btn-ghost !px-3 !py-2" title="Régénérer le code">
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Formulaire */}
      <TableForm
        open={showForm || !!editing}
        table={editing}
        onClose={() => { setShowForm(false); setEditing(null); }}
      />

      {/* QR agrandi */}
      <Modal
        open={!!qrTable}
        onClose={() => setQrTable(null)}
        title={`QR code — Table ${qrTable?.number ?? ""}`}
        description="Scannez ce code pour accéder à la carte et commander depuis la table."
      >
        {qrTable && (
          <div className="flex flex-col items-center">
            <div className="rounded-2xl bg-white p-5 shadow-glow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrTable.qrDataUrl} alt="QR code" className="h-56 w-56" />
            </div>
            <p className="mt-5 font-mono text-xs text-ink-muted">{qrTable.qrUrl}</p>
            <div className="mt-5 flex gap-3">
              <button className="btn-ghost" onClick={() => copyLink(qrTable)}><Copy size={15} /> Copier le lien</button>
              <a href={qrTable.qrDataUrl} download={`qr-${qrTable.number}.png`} className="btn-accent"><Download size={15} /> Télécharger</a>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Supprimer la table ${deleting?.number ?? ""} ?`}
        description="Le QR code et le lien associés seront supprimés. Les anciennes commandes seront conservées."
        confirmLabel="Supprimer"
        loading={pending}
      />
    </div>
  );
}

// Formulaire séparé pour garder le composant principal lisible
function TableForm({
  open,
  table,
  onClose,
}: {
  open: boolean;
  table: TableCardData | null;
  onClose: () => void;
}) {
  const [number, setNumber] = useState("");
  const [seats, setSeats] = useState(2);
  const [location, setLocation] = useState("Salle principale");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Réinitialiser à l'ouverture
  useEffect(() => {
    if (open) {
      setNumber(table?.number ?? "");
      setSeats(table?.seats ?? 2);
      setLocation(table?.location ?? "Salle principale");
      setError(null);
    }
  }, [open, table]);

  function submit() {
    if (!number.trim()) return setError("Le numéro est requis.");
    startTransition(async () => {
      const res = table
        ? await updateTable({ id: table.id, number, seats, location })
        : await createTable({ number, seats, location });
      if (res.ok) onClose();
      else setError(res.error ?? "Erreur.");
    });
  }

  return (
    <Modal open={open} onClose={onClose} title={table ? `Modifier la table ${table.number}` : "Ajouter une table"} description="Les tables reçoivent chacune un QR code unique.">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Numéro / Nom">
            <input className="input" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="T13, Terrasse 2..." />
          </Field>
          <Field label="Nombre de places">
            <input className="input" type="number" min={1} value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
          </Field>
        </div>
        <Field label="Emplacement">
          <select className="input" value={location} onChange={(e) => setLocation(e.target.value)}>
            <option>Salle principale</option>
            <option>Terrasse</option>
            <option>VIP</option>
            <option>Salle privée</option>
            <option>Comptoir</option>
          </select>
        </Field>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-accent" onClick={submit} disabled={pending}>
            {pending ? <Spinner size={16} /> : <Check size={16} />}
            {table ? "Enregistrer" : "Créer la table"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
