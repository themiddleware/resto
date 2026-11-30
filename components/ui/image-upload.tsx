"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Trash2, Link2, UploadCloud, AlertCircle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui";
import { uploadImage, deleteImage } from "@/app/actions/upload";

export function ImageUpload({
  value,
  onChange,
  label = "Image",
  hint,
  aspect = "h-36",
  compact = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  aspect?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [publicId, setPublicId] = useState<string | null>(null);

  function handleFile(file?: File) {
    if (!file) return;
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const res = await uploadImage(formData);
      if (res.ok && res.url) {
        onChange(res.url);
        setPublicId(res.publicId ?? null);
        setShowUrl(false);
      } else {
        setError(res.error ?? "Upload impossible.");
      }
    });
  }

  function remove() {
    if (publicId) deleteImage(publicId).catch(() => {});
    onChange("");
    setPublicId(null);
    setError(null);
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="label mb-0">{label}</span>
        <button
          type="button"
          onClick={() => setShowUrl((v) => !v)}
          className="flex items-center gap-1 text-[11px] font-medium text-ink-subtle transition hover:text-accent"
        >
          <Link2 size={12} /> {showUrl ? "Importer un fichier" : "Coller une URL"}
        </button>
      </div>

      {showUrl ? (
        <div className="relative">
          <Link2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
          <input
            className="input !pl-9"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://exemple.fr/image.jpg"
          />
        </div>
      ) : value ? (
        <div className={cn("group relative overflow-hidden rounded-xl border border-line bg-canvas", aspect)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Aperçu" className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-overlay/55 opacity-0 backdrop-blur-[2px] transition group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={pending}
              className="btn-ghost !px-3 !py-2 !text-xs"
            >
              <ImagePlus size={14} /> Remplacer
            </button>
            <button type="button" onClick={remove} className="btn-danger !px-3 !py-2 !text-xs">
              <Trash2 size={14} /> Retirer
            </button>
          </div>
          <div className="absolute left-2 top-2 rounded-md bg-success/90 px-2 py-1 text-[10px] font-bold text-white shadow-sm">
            <Check size={10} className="mr-1 inline" /> Image chargée
          </div>
          {pending && (
            <div className="absolute inset-0 flex items-center justify-center bg-overlay/60 text-white">
              <Spinner size={22} />
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          disabled={pending}
          className={cn(
            "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition",
            compact ? "py-5" : "py-8",
            dragging ? "border-accent bg-accent/10" : "border-line bg-canvas/50 hover:border-accent/50 hover:bg-accent/[0.04]",
            pending && "opacity-70"
          )}
        >
          {pending ? (
            <>
              <Spinner size={22} />
              <span className="mt-3 text-xs font-semibold text-accent">Envoi vers Cloudinary...</span>
            </>
          ) : (
            <>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <UploadCloud size={21} />
              </div>
              <span className="text-sm font-semibold">Cliquez ou glissez une image ici</span>
              <span className="mt-1 text-xs text-ink-subtle">JPG, PNG, WEBP ou GIF · 8 Mo maximum</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {error && (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-danger">
          <AlertCircle size={13} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      {hint && !error && <p className="mt-1.5 text-[11px] text-ink-subtle">{hint}</p>}
    </div>
  );
}
