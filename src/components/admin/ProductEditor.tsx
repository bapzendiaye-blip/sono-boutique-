"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

import { adminFetch, uploadImage, uploadVideo } from "@/components/admin/api";
import { Field } from "@/components/admin/ui";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlayIcon, PlusIcon } from "@/components/ui/icons";
import type { Category, MediaItem, Product } from "@/lib/shop";

export function ProductEditor({
  product,
  categories,
  onDone,
  onCancel,
  onError,
}: {
  product: Product | null;
  categories: Category[];
  onDone: () => void;
  onCancel: () => void;
  onError: (error: unknown) => void;
}) {
  const [form, setForm] = useState({
    name: product?.name ?? "",
    categoryId: String(product?.category?.id ?? categories[0]?.id ?? ""),
    price: String(product?.price ?? 20000),
    promoPrice: product?.promoPrice ? String(product.promoPrice) : "",
    summary: product?.summary ?? "",
    description: product?.description ?? "",
    variantLabel: product?.variantLabel ?? "",
    variants: product?.variants.join(", ") ?? "",
    available: product?.available ?? true,
    popular: product?.popular ?? false,
    featured: product?.featured ?? false,
  });
  const [media, setMedia] = useState<MediaItem[]>(product?.media ?? []);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const addFiles = async (event: ChangeEvent<HTMLInputElement>, kind: "image" | "video") => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    setError("");
    try {
      for (const [i, file] of files.entries()) {
        setBusy(`Envoi ${i + 1}/${files.length}…`);
        if (kind === "image") {
          const url = await uploadImage(file);
          setMedia((m) => [...m, { type: "image", url }]);
        } else {
          const { url, poster } = await uploadVideo(file);
          setMedia((m) => [...m, { type: "video", url, ...(poster ? { poster } : {}) }]);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Envoi impossible.");
      onError(e);
    } finally {
      setBusy("");
    }
  };

  const move = (index: number, delta: number) =>
    setMedia((list) => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy("Enregistrement…");
    try {
      await adminFetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
        method: product ? "PUT" : "POST",
        json: {
          ...form,
          categoryId: form.categoryId ? Number(form.categoryId) : null,
          price: Number(form.price),
          promoPrice: form.promoPrice ? Number(form.promoPrice) : null,
          variants: form.variants.split(",").map((v) => v.trim()).filter(Boolean),
          media,
        },
      });
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
      onError(e);
    } finally {
      setBusy("");
    }
  };

  const check = (key: "available" | "popular" | "featured", label: string) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl bg-white/5 px-4 text-sm font-bold">
      <input type="checkbox" checked={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))} className="size-4 accent-[#f2c572]" />
      {label}
    </label>
  );

  const picker = "btn btn-glass cursor-pointer !min-h-11 !text-sm";

  return (
    <form onSubmit={save} className="glass animate-fade-up space-y-6 rounded-[2rem] p-4 md:p-7">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{product ? "Modifier le produit" : "Nouveau produit"}</h2>
        <button type="button" onClick={onCancel} className="grid size-10 place-items-center rounded-full bg-white/8 hover:bg-white/15" aria-label="Fermer">
          <CloseIcon />
        </button>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Photos et vidéo (la première photo est l&apos;image principale)</legend>
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-7">
          {media.map((item, i) => (
            <li key={item.url} className="overflow-hidden rounded-2xl bg-white/5">
              <div className="relative aspect-[4/5] bg-tile">
                {item.type === "video" ? (
                  <>
                    <video src={item.url} poster={item.poster} muted preload="metadata" className="h-full w-full object-cover" />
                    <PlayIcon className="absolute left-2 top-2 text-white drop-shadow" />
                  </>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt={`Photo ${i + 1}`} className="h-full w-full object-contain" />
                )}
                <button type="button" onClick={() => setMedia((m) => m.filter((_, j) => j !== i))} className="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-ink/85 text-rose-200" aria-label="Retirer ce média">
                  <CloseIcon width={15} height={15} />
                </button>
              </div>
              <div className="flex justify-between p-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-25" aria-label="Déplacer avant">
                  <ChevronLeftIcon width={16} height={16} />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === media.length - 1} className="grid size-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-25" aria-label="Déplacer après">
                  <ChevronRightIcon width={16} height={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className={picker}>
            <PlusIcon width={16} height={16} /> Ajouter des photos
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addFiles(e, "image")} disabled={Boolean(busy)} />
          </label>
          <label className={picker}>
            <PlayIcon width={14} height={14} /> Ajouter une vidéo
            <input type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => addFiles(e, "video")} disabled={Boolean(busy)} />
          </label>
          <span className="text-xs text-muted">MP4 recommandé, 40 Mo maximum.</span>
        </div>
      </fieldset>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nom du produit *">
          <input className="field" required minLength={2} maxLength={120} value={form.name} onChange={set("name")} />
        </Field>
        <Field label="Catégorie">
          <select className="field" value={form.categoryId} onChange={set("categoryId")}>
            <option value="">Sans catégorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Prix régulier (FCFA) *">
          <input className="field" required inputMode="numeric" value={form.price} onChange={set("price")} />
        </Field>
        <Field label="Prix promo (FCFA)" hint="Laissez vide s'il n'y a pas de réduction.">
          <input className="field" inputMode="numeric" value={form.promoPrice} onChange={set("promoPrice")} />
        </Field>
        <Field label="Variantes" hint="Séparées par des virgules. Ex. : 40, 41, 42 ou Noir, Camel">
          <input className="field" value={form.variants} onChange={set("variants")} />
        </Field>
        <Field label="Nom des variantes" hint="Ex. : Pointure, Taille, Couleur">
          <input className="field" value={form.variantLabel} onChange={set("variantLabel")} />
        </Field>
      </div>
      <Field label="Résumé (une phrase)">
        <input className="field" maxLength={220} value={form.summary} onChange={set("summary")} />
      </Field>
      <Field label="Description complète">
        <textarea className="field" rows={6} maxLength={5000} value={form.description} onChange={set("description")} />
      </Field>
      <div className="flex flex-wrap gap-2">
        {check("available", "Disponible")}
        {check("popular", "Populaire")}
        {check("featured", "Recommandé")}
      </div>

      {error && <p className="text-sm font-bold text-rose-300" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-gold" disabled={Boolean(busy)}>
          {busy || "Enregistrer le produit"}
        </button>
        <button type="button" className="btn btn-glass" onClick={onCancel}>Annuler</button>
      </div>
    </form>
  );
}
