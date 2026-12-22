"use client";

import { useState, type FormEvent } from "react";

import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { whatsappUrl } from "@/lib/whatsapp";

const EMPTY = { name: "", phone: "", email: "", message: "", website: "" };

export function ContactForm({ whatsapp }: { whatsapp: string }) {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(EMPTY);

  const update = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Envoi impossible.");
      setSent(form);
      setForm(EMPTY);
      setState("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Envoi impossible.");
      setState("idle");
    }
  };

  if (state === "done") {
    return (
      <div className="glass animate-fade-up flex flex-col items-center justify-center rounded-[2rem] p-8 text-center" role="status">
        <span className="grid size-16 place-items-center rounded-full bg-aqua/15 text-aqua">
          <CheckIcon width={32} height={32} />
        </span>
        <p className="mt-4 font-display text-2xl font-bold">Message enregistré</p>
        <p className="mt-2 text-muted">Nous vous recontacterons. Pour une réponse plus rapide, envoyez-le aussi sur WhatsApp.</p>
        <a
          href={whatsappUrl(whatsapp, `Bonjour, je suis ${sent.name}.\n${sent.message}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-wa mt-6"
        >
          <WhatsAppIcon /> Envoyer sur WhatsApp
        </a>
        <button type="button" onClick={() => setState("idle")} className="mt-3 min-h-11 text-sm font-bold text-muted hover:text-cream">
          Écrire un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="glass space-y-3 rounded-[2rem] p-5 md:p-7">
      <h2 className="text-2xl font-bold">Envoyer un message</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="field" required minLength={2} maxLength={80} value={form.name} onChange={update("name")} placeholder="Votre nom *" autoComplete="name" aria-label="Votre nom" />
        <input className="field" required type="tel" maxLength={30} value={form.phone} onChange={update("phone")} placeholder="Téléphone *" autoComplete="tel" aria-label="Téléphone" />
      </div>
      <input className="field" type="email" maxLength={120} value={form.email} onChange={update("email")} placeholder="E-mail (facultatif)" autoComplete="email" aria-label="E-mail" />
      <textarea className="field" required minLength={5} maxLength={2000} rows={5} value={form.message} onChange={update("message")} placeholder="Votre message *" aria-label="Votre message" />
      <input value={form.website} onChange={update("website")} name="website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] size-px opacity-0" aria-hidden />
      {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
      <button type="submit" className="btn btn-gold w-full" disabled={state === "sending"}>
        {state === "sending" ? "Envoi…" : "Envoyer le message"}
      </button>
    </form>
  );
}
