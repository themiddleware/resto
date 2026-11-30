"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  EyeOff,
  Eye,
  BookOpen,
  Layers3,
  Image as ImageIcon,
  Check,
  FolderPlus,
  X,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Badge, Card, EmptyState, Field, PageHeader, Spinner } from "@/components/ui";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { ImageUpload } from "@/components/ui/image-upload";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  createMenuItem,
  updateMenuItem,
  toggleMenuItemAvailable,
  deleteMenuItem,
} from "@/app/actions/menu";

export type MenuCategoryData = {
  id: string;
  name: string;
  description: string | null;
  count: number;
};

export type MenuItemData = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  featured: boolean;
  tags: string[];
  categoryId: string | null;
  categoryName: string | null;
  stockItemId: string | null;
  stockQuantity: number;
};

export type StockOption = { id: string; name: string; unit: string };

const emojiFor = (category: string | null) => {
  const c = (category ?? "").toLowerCase();
  if (c.includes("entr")) return "🥗";
  if (c.includes("plat") || c.includes("main")) return "🍛";
  if (c.includes("dessert")) return "🍰";
  if (c.includes("boisson")) return "🥤";
  return "🍽️";
};

export function MenuBoard({
  categories,
  items,
  stockOptions,
}: {
  categories: MenuCategoryData[];
  items: MenuItemData[];
  stockOptions: StockOption[];
}) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [editingItem, setEditingItem] = useState<MenuItemData | "new" | null>(null);
  const [editingCategory, setEditingCategory] = useState<MenuCategoryData | "new" | null>(null);
  const [deleting, setDeleting] = useState<{ type: "item" | "category"; id: string; name: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      activeCategory === "ALL"
        ? items
        : items.filter((i) => i.categoryId === activeCategory),
    [items, activeCategory]
  );

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function toggleAvailability(item: MenuItemData) {
    startTransition(async () => {
      await toggleMenuItemAvailable(item.id);
      flash(`${item.name} ${item.available ? "masqué" : "disponible"}.`);
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      const res =
        deleting.type === "item"
          ? await deleteMenuItem(deleting.id)
          : await deleteCategory(deleting.id);
      if (res.ok) flash(`${deleting.name} supprimé.`);
      setDeleting(null);
    });
  }

  return (
    <div>
      <PageHeader
        title="Carte & Menus"
        description="Construisez une carte digitale qui donnera envie à vos clients de commander."
        action={
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => setEditingCategory("new")}>
              <FolderPlus size={16} /> Catégorie
            </button>
            <button className="btn-accent" onClick={() => setEditingItem("new")}>
              <Plus size={16} /> Nouvel article
            </button>
          </div>
        }
      />

      {toast && (
        <div className="mb-5 animate-fade-in rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">✓ {toast}</div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Articles", value: items.length, icon: BookOpen },
          { label: "Catégories", value: categories.length, icon: Layers3 },
          { label: "En vedette", value: items.filter((i) => i.featured).length, icon: Star },
        ].map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-4">
            <div className="rounded-xl bg-accent/10 p-2.5 text-accent"><s.icon size={19} /></div>
            <div>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs text-ink-subtle">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Catégories */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveCategory("ALL")}
          className={cn(
            "shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
            activeCategory === "ALL"
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-line bg-soft/60 text-ink-muted hover:text-ink"
          )}
        >
          Tous <span className="ml-1 opacity-60">{items.length}</span>
        </button>
        {categories.map((c) => (
          <div key={c.id} className="group flex shrink-0 items-center">
            <button
              onClick={() => setActiveCategory(c.id)}
              className={cn(
                "rounded-l-xl border py-2.5 pl-4 pr-3 text-sm font-medium transition",
                activeCategory === c.id
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-line bg-soft/60 text-ink-muted hover:text-ink"
              )}
            >
              {c.name} <span className="ml-1 opacity-60">{c.count}</span>
            </button>
            <button
              onClick={() => setEditingCategory(c)}
              className="rounded-r-xl border border-l-0 border-line bg-soft/60 py-2.5 pl-2 pr-2.5 text-ink-subtle transition hover:text-accent"
              title="Modifier la catégorie"
            >
              <Pencil size={12} />
            </button>
          </div>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Aucun article dans cette catégorie"
          description="Ajoutez votre premier plat pour le rendre visible sur le menu QR et votre site."
          action={<button className="btn-accent" onClick={() => setEditingItem("new")}><Plus size={16} /> Ajouter un article</button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
            <Card key={item.id} hover className={cn("group overflow-hidden", !item.available && "opacity-60")}>
              <div className="relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-br from-accent/20 via-surface to-base">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-5xl drop-shadow-lg">{emojiFor(item.categoryName)}</span>
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  {item.featured && (
                    <Badge color="#F59E0B"><Star size={10} fill="currentColor" /> Vedette</Badge>
                  )}
                  {!item.available && <Badge color="#EF4444">Masqué</Badge>}
                </div>
                <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <button onClick={() => toggleAvailability(item)} disabled={pending} className="rounded-lg bg-overlay/50 p-1.5 text-white backdrop-blur hover:bg-overlay/70" title={item.available ? "Masquer" : "Rendre disponible"}>
                    {item.available ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold leading-snug">{item.name}</h3>
                  <span className="shrink-0 text-sm font-bold text-accent">{formatPrice(item.price)}</span>
                </div>
                {item.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">{item.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.categoryName && <span className="badge bg-soft text-ink-subtle">{item.categoryName}</span>}
                  {item.tags.map((t) => <span key={t} className="badge bg-info/10 text-info">{t}</span>)}
                </div>
                <div className="mt-4 flex gap-2 border-t border-line pt-3">
                  <button onClick={() => setEditingItem(item)} className="btn-ghost flex-1 !py-2 !text-xs">
                    <Pencil size={13} /> Modifier
                  </button>
                  <button onClick={() => setDeleting({ type: "item", id: item.id, name: item.name })} className="btn-ghost !px-3 !py-2 text-danger hover:!border-danger/30 hover:!bg-danger/10" title="Supprimer">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editingItem && (
        <ItemForm
          item={editingItem === "new" ? null : editingItem}
          categories={categories}
          stockOptions={stockOptions}
          onClose={() => setEditingItem(null)}
          onSaved={(msg) => { setEditingItem(null); flash(msg); }}
        />
      )}

      {editingCategory && (
        <CategoryForm
          category={editingCategory === "new" ? null : editingCategory}
          onClose={() => setEditingCategory(null)}
          onSaved={(msg) => { setEditingCategory(null); flash(msg); }}
        />
      )}

      <ConfirmModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Supprimer « ${deleting?.name ?? ""} » ?`}
        description={deleting?.type === "category"
          ? "Les articles de cette catégorie seront conservés mais deviendront sans catégorie."
          : "Cet article sera retiré de votre carte et des menus QR."}
        confirmLabel="Supprimer"
        loading={pending}
      />
    </div>
  );
}

function CategoryForm({
  category,
  onClose,
  onSaved,
}: {
  category: MenuCategoryData | null;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(category?.name ?? "");
    setDescription(category?.description ?? "");
    setError(null);
  }, [category]);

  function submit() {
    if (!name.trim()) return setError("Le nom est requis.");
    startTransition(async () => {
      const res = category
        ? await updateCategory({ id: category.id, name, description })
        : await createCategory({ name, description });
      if (res.ok) onSaved(category ? "Catégorie modifiée." : "Catégorie créée.");
      else setError(res.error ?? "Erreur.");
    });
  }

  return (
    <Modal open onClose={onClose} title={category ? "Modifier la catégorie" : "Nouvelle catégorie"} size="sm">
      <div className="space-y-4">
        <Field label="Nom">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Plats grillés" />
        </Field>
        <Field label="Description (optionnelle)">
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Une courte description" />
        </Field>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-accent" onClick={submit} disabled={pending}>
            {pending ? <Spinner size={16} /> : <Check size={16} />} Enregistrer
          </button>
        </div>
      </div>
    </Modal>
  );
}

function ItemForm({
  item,
  categories,
  stockOptions,
  onClose,
  onSaved,
}: {
  item: MenuItemData | null;
  categories: MenuCategoryData[];
  stockOptions: StockOption[];
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [featured, setFeatured] = useState(false);
  const [tags, setTags] = useState("");
  const [stockItemId, setStockItemId] = useState("");
  const [stockQuantity, setStockQuantity] = useState("1");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(item?.name ?? "");
    setDescription(item?.description ?? "");
    setPrice(item ? String(item.price) : "");
    setCategoryId(item?.categoryId ?? categories[0]?.id ?? "");
    setImageUrl(item?.imageUrl ?? "");
    setFeatured(item?.featured ?? false);
    setTags(item?.tags.join(", ") ?? "");
    setStockItemId(item?.stockItemId ?? "");
    setStockQuantity(item ? String(item.stockQuantity) : "1");
    setError(null);
  }, [item, categories]);

  function submit() {
    const payload = {
      name,
      description,
      price: Number(price),
      categoryId: categoryId || null,
      imageUrl,
      featured,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      stockItemId: stockItemId || null,
      stockQuantity: Number(stockQuantity) || 1,
    };
    if (!name.trim()) return setError("Le nom est requis.");
    if (payload.price <= 0) return setError("Le prix doit être supérieur à 0.");

    startTransition(async () => {
      const res = item ? await updateMenuItem({ id: item.id, ...payload }) : await createMenuItem(payload);
      if (res.ok) onSaved(item ? "Article modifié." : "Article ajouté à la carte.");
      else setError(res.error ?? "Erreur.");
    });
  }

  return (
    <Modal open onClose={onClose} title={item ? `Modifier « ${item.name} »` : "Nouvel article"} description="Ces informations apparaîtront sur le menu QR et votre site web." size="lg">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de l'article">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Thieboudienne" />
          </Field>
          <Field label="Prix (FCFA)">
            <input className="input" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="5500" />
          </Field>
        </div>

        <Field label="Description">
          <textarea className="input min-h-[80px] resize-y" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ingrédients, préparation..." />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Catégorie">
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Sans catégorie</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Tags" hint="Séparés par une virgule (ex : Végétarien, Picant)">
            <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Végétarien, Nouveau" />
          </Field>
        </div>

        <ImageUpload
          value={imageUrl}
          onChange={setImageUrl}
          label="Photo du plat (optionnelle)"
          hint="Envoyée sur Cloudinary, elle apparaîtra sur le menu QR et votre site."
          compact
        />

        <div className="rounded-xl border border-line bg-soft/60 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">Liaison stock (optionnelle)</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ingrédient / référence">
              <select className="input" value={stockItemId} onChange={(e) => setStockItemId(e.target.value)}>
                <option value="">Aucune liaison</option>
                {stockOptions.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.unit})</option>)}
              </select>
            </Field>
            <Field label="Quantité consommée par vente">
              <input className="input" type="number" min={0} step="0.1" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} />
            </Field>
          </div>
          <p className="mt-2 text-[11px] text-ink-subtle">Le stock sera décrémenté automatiquement à chaque commande de cet article.</p>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-soft/60 p-3">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-accent" />
          <span className="text-sm">Mettre en vedette sur le site public</span>
          <Star size={15} className="ml-auto text-accent" />
        </label>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-line pt-4">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn-accent" onClick={submit} disabled={pending}>
            {pending ? <Spinner size={16} /> : <Check size={16} />}
            {item ? "Enregistrer" : "Ajouter à la carte"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
