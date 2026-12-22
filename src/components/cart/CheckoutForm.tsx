"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";

import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { formatPrice, type ShopSettings } from "@/lib/shop";
import { newReference, orderMessage, whatsappUrl, type Customer } from "@/lib/whatsapp";

export type CheckoutLine = { productId: number; name: string; variant: string; price: number; qty: number };

const EMPTY: Customer = { name: "", phone: "", address: "", note: "" };
const STORAGE_KEY = "bdss-customer-v1";

export function CheckoutForm({
  lines,
  settings,
  onClear,
}: {
  lines: CheckoutLine[];
  settings: Pick<ShopSettings, "brandName" | "whatsapp">;
  onClear?: () => void;
}) {
  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [showErrors, setShowErrors] = useState(false);
  const [sent, setSent] = useState(false);
  const signature = JSON.stringify(lines);
  // Nouvelle référence dès que le contenu de la commande change.
  const reference = useMemo(() => newReference(), [signature]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      // Coordonnées mémorisées sur l'appareil du client (navigateur uniquement).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setCustomer({ ...EMPTY, ...saved, note: "" });
    } catch {
      /* ignore */
    }
  }, []);

  const errors = {
    name: customer.name.trim().length < 2 ? "Indiquez votre nom." : "",
    phone: customer.phone.replace(/\D/g, "").length < 7 ? "Indiquez votre numéro." : "",
    address: customer.address.trim().length < 3 ? "Indiquez votre quartier et votre ville." : "",
  };
  const valid = !errors.name && !errors.phone && !errors.address && lines.length > 0;
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const href = whatsappUrl(
    settings.whatsapp,
    orderMessage({ brand: settings.brandName, reference, customer, lines }),
  );

  const update = (key: keyof Customer, value: string) => {
    setCustomer((c) => ({ ...c, [key]: value }));
    setSent(false);
  };

  const send = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!valid) {
      event.preventDefault();
      setShowErrors(true);
      const first = (["name", "phone", "address"] as const).find((k) => errors[k]);
      event.currentTarget.closest("form")?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customer));
    } catch {
      /* ignore */
    }
    void fetch("/api/orders", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reference,
        ...customer,
        items: lines.map((l) => ({ productId: l.productId, variant: l.variant, qty: l.qty })),
      }),
    }).catch(() => undefined);
    setSent(true);
  };

  const field = (key: "name" | "phone" | "address", label: string, props: Record<string, string>) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-muted">{label}</span>
      <input
        {...props}
        name={key}
        value={customer[key]}
        onChange={(e) => update(key, e.target.value)}
        className="field"
        aria-invalid={showErrors && Boolean(errors[key])}
      />
      {showErrors && errors[key] && <span className="mt-1 block text-xs text-rose-300">{errors[key]}</span>}
    </label>
  );

  return (
    <form className="space-y-3" onSubmit={(e) => e.preventDefault()} noValidate>
      {field("name", "Nom complet *", { autoComplete: "name", placeholder: "Votre nom" })}
      {field("phone", "Téléphone *", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "7X XXX XX XX" })}
      {field("address", "Adresse de livraison *", { autoComplete: "street-address", placeholder: "Quartier, ville, repère" })}
      <label className="block">
        <span className="mb-1.5 block text-xs font-bold text-muted">Note (facultatif)</span>
        <textarea
          value={customer.note}
          onChange={(e) => update("note", e.target.value)}
          className="field resize-none"
          rows={2}
          maxLength={500}
          placeholder="Heure préférée, précisions…"
        />
      </label>

      <div className="flex items-baseline justify-between pt-1">
        <span className="text-sm text-muted">Total à régler avec le vendeur</span>
        <span className="font-display text-xl font-bold text-gold">{formatPrice(total)}</span>
      </div>

      <a href={href} target="_blank" rel="noopener noreferrer" onClick={send} className="btn btn-wa w-full">
        <WhatsAppIcon /> Commander via WhatsApp
      </a>

      {sent ? (
        <div className="animate-fade-up rounded-2xl border border-wa/30 bg-wa/10 p-4 text-sm" role="status">
          <p className="flex items-center gap-2 font-bold text-cream">
            <CheckIcon className="text-wa" /> Message prêt dans WhatsApp
          </p>
          <p className="mt-1 text-muted">
            Appuyez sur « Envoyer » dans WhatsApp pour confirmer. Référence {reference}.
          </p>
          {onClear && (
            <button type="button" onClick={onClear} className="mt-2 text-xs font-bold text-gold underline underline-offset-4">
              J&apos;ai envoyé : vider le panier
            </button>
          )}
        </div>
      ) : (
        <p className="text-center text-xs text-muted">Aucun paiement en ligne : vous finalisez sur WhatsApp.</p>
      )}
    </form>
  );
}
