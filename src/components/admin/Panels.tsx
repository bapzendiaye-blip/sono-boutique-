"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

import { adminFetch, uploadImage, uploadVideo } from "@/components/admin/api";
import { ConfirmButton, Field } from "@/components/admin/ui";
import { formatPrice, isCompleteSenegalNumber, type Category, type OrderLine, type ShopSettings } from "@/lib/shop";

export type OrderRow = {
  id: number;
  reference: string;
  name: string;
  phone: string;
  address: string;
  note: string;
  items: OrderLine[];
  total: number;
  createdAt: string;
};

export type MessageRow = { id: number; name: string; phone: string; email: string; message: string; createdAt: string };

type Run = (action: () => Promise<unknown>, success?: string) => Promise<void>;

const date = (value: string) => new Date(value).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });

export function CategoriesPanel({ categories, run }: { categories: Category[]; run: Run }) {
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");

  const create = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await adminFetch("/api/admin/categories", { method: "POST", json: { name, tagline } });
      setName("");
      setTagline("");
    }, "Catégorie ajoutée.");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="glass grid gap-3 rounded-3xl p-4 md:grid-cols-[1fr_1.4fr_auto]">
        <input className="field" placeholder="Nouvelle catégorie" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} aria-label="Nom de la catégorie" />
        <input className="field" placeholder="Phrase de présentation (facultatif)" value={tagline} onChange={(e) => setTagline(e.target.value)} aria-label="Présentation" />
        <button className="btn btn-gold" type="submit">Ajouter</button>
      </form>
      {categories.map((c) => (
        <form
          key={`${c.id}-${c.name}-${c.tagline}-${c.sortOrder}`}
          className="grid items-center gap-2 rounded-3xl border border-white/8 bg-white/[0.03] p-3 md:grid-cols-[1fr_1.4fr_5.5rem_auto_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void run(
              () =>
                adminFetch("/api/admin/categories", {
                  method: "PUT",
                  json: { id: c.id, name: data.get("name"), tagline: data.get("tagline"), sortOrder: Number(data.get("sortOrder")) },
                }),
              "Catégorie mise à jour.",
            );
          }}
        >
          <input name="name" className="field" defaultValue={c.name} aria-label="Nom" />
          <input name="tagline" className="field" defaultValue={c.tagline} aria-label="Présentation" />
          <input name="sortOrder" className="field" inputMode="numeric" defaultValue={c.sortOrder} aria-label="Ordre d'affichage" title="Ordre d'affichage" />
          <button type="submit" className="btn btn-glass !min-h-11">Enregistrer</button>
          <ConfirmButton onConfirm={() => void run(() => adminFetch(`/api/admin/categories?id=${c.id}`, { method: "DELETE" }), "Catégorie supprimée.")}>
            Supprimer
          </ConfirmButton>
        </form>
      ))}
    </div>
  );
}

export function SettingsPanel({ settings, run }: { settings: ShopSettings; run: Run }) {
  const [form, setForm] = useState(settings);
  const [busy, setBusy] = useState("");
  const set = (key: keyof ShopSettings) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const upload = (kind: "logo" | "video") => (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy("Envoi du fichier…");
    void run(async () => {
      try {
        const patch =
          kind === "logo"
            ? { logoUrl: await uploadImage(file) }
            : await uploadVideo(file).then((v) => ({ videoUrl: v.url, videoPoster: v.poster, videoTitle: "" }));
        setForm((f) => ({ ...f, ...patch }));
        await adminFetch("/api/admin/settings", { method: "PUT", json: patch });
      } finally {
        setBusy("");
      }
    }, "Fichier enregistré.");
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    void run(() => adminFetch("/api/admin/settings", { method: "PUT", json: form }), "Réglages enregistrés.");
  };

  return (
    <form onSubmit={save} className="glass space-y-5 rounded-[2rem] p-4 md:p-7">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nom de la boutique">
          <input className="field" value={form.brandName} onChange={set("brandName")} required />
        </Field>
        <Field label="E-mail">
          <input className="field" type="email" value={form.email} onChange={set("email")} />
        </Field>
        <Field label="Numéro WhatsApp (avec 221)" hint="Chiffres uniquement, ex. 221 puis les 9 chiffres.">
          <input className="field" inputMode="tel" value={form.whatsapp} onChange={set("whatsapp")} required />
          {!isCompleteSenegalNumber(form.whatsapp) && (
            <span className="mt-1 block text-xs font-bold text-rose-300">
              Ce numéro semble incomplet : un numéro sénégalais a 9 chiffres après 221.
            </span>
          )}
        </Field>
        <Field label="Téléphone affiché">
          <input className="field" value={form.phone} onChange={set("phone")} />
        </Field>
        <Field label="Titre de livraison">
          <input className="field" value={form.deliveryTitle} onChange={set("deliveryTitle")} />
        </Field>
        <Field label="Message du bandeau">
          <input className="field" value={form.announcement} onChange={set("announcement")} />
        </Field>
      </div>
      <Field label="Informations de livraison">
        <textarea className="field" rows={4} value={form.deliveryDetails} onChange={set("deliveryDetails")} />
      </Field>
      <Field label="Légende de la vidéo d'accueil">
        <input className="field" value={form.videoTitle} onChange={set("videoTitle")} />
      </Field>

      <div className="grid gap-4 md:grid-cols-2">
        {(["logo", "video"] as const).map((kind) => {
          const current = kind === "logo" ? form.logoUrl : form.videoUrl;
          return (
            <div key={kind} className="rounded-3xl bg-white/5 p-4">
              <p className="mb-2 text-sm font-bold">{kind === "logo" ? "Logo" : "Vidéo de la page d'accueil"}</p>
              {current &&
                (kind === "logo" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={current} alt="Logo actuel" className="mb-3 h-16 w-auto object-contain" />
                ) : (
                  <video src={current} poster={form.videoPoster} controls preload="none" className="mb-3 aspect-video w-full rounded-2xl bg-black" />
                ))}
              <div className="flex flex-wrap gap-2">
                <label className="btn btn-glass cursor-pointer !min-h-10 !text-sm">
                  {current ? "Remplacer" : "Importer"}
                  <input type="file" accept={kind === "logo" ? "image/*" : "video/mp4,video/webm,video/quicktime"} className="sr-only" onChange={upload(kind)} disabled={Boolean(busy)} />
                </label>
                {current && (
                  <ConfirmButton
                    onConfirm={() => {
                      const patch = kind === "logo" ? { logoUrl: "" } : { videoUrl: "", videoPoster: "" };
                      setForm((f) => ({ ...f, ...patch }));
                      void run(() => adminFetch("/api/admin/settings", { method: "PUT", json: patch }), "Fichier retiré.");
                    }}
                  >
                    Retirer
                  </ConfirmButton>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <button type="submit" className="btn btn-gold" disabled={Boolean(busy)}>{busy || "Enregistrer les réglages"}</button>
    </form>
  );
}

export function OrdersPanel({ orders, run }: { orders: OrderRow[]; run: Run }) {
  if (!orders.length) return <p className="text-muted">Aucune commande enregistrée pour le moment.</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Commandes préparées depuis le site. Une commande n&apos;est confirmée que si le client a envoyé le message sur WhatsApp.
      </p>
      {orders.map((o) => (
        <article key={o.id} className="rounded-3xl border border-white/8 bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-bold">{o.name} · <a className="text-wa underline" href={`tel:${o.phone}`}>{o.phone}</a></p>
            <p className="text-xs text-muted">{o.reference} · {date(o.createdAt)}</p>
          </div>
          <p className="text-sm text-muted">{o.address}{o.note && ` — ${o.note}`}</p>
          <ul className="my-2 text-sm">
            {o.items.map((l, i) => (
              <li key={i}>{l.qty} × {l.name}{l.variant && ` (${l.variant})`} — {formatPrice(l.price * l.qty)}</li>
            ))}
          </ul>
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-bold text-gold">{formatPrice(o.total)}</p>
            <ConfirmButton onConfirm={() => void run(() => adminFetch(`/api/admin/records?type=order&id=${o.id}`, { method: "DELETE" }))}>
              Supprimer
            </ConfirmButton>
          </div>
        </article>
      ))}
    </div>
  );
}

export function MessagesPanel({ messages, run }: { messages: MessageRow[]; run: Run }) {
  if (!messages.length) return <p className="text-muted">Aucun message reçu.</p>;
  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <article key={m.id} className="rounded-3xl border border-white/8 bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-bold">{m.name} · <a className="text-wa underline" href={`tel:${m.phone}`}>{m.phone}</a></p>
            <p className="text-xs text-muted">{date(m.createdAt)}</p>
          </div>
          {m.email && <a className="text-sm text-gold underline" href={`mailto:${m.email}`}>{m.email}</a>}
          <p className="my-2 whitespace-pre-line text-sm">{m.message}</p>
          <ConfirmButton onConfirm={() => void run(() => adminFetch(`/api/admin/records?type=message&id=${m.id}`, { method: "DELETE" }))}>
            Supprimer
          </ConfirmButton>
        </article>
      ))}
    </div>
  );
}
