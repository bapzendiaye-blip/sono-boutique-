"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CartLines } from "@/components/cart/CartLines";
import { useCart } from "@/components/cart/CartProvider";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { BagIcon, ChevronLeftIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/Sheet";
import { formatPrice, type ShopSettings } from "@/lib/shop";

export function CartDrawer({ settings }: { settings: ShopSettings }) {
  const { drawerOpen, closeDrawer, items, total, count, clear, refresh } = useCart();
  const [step, setStep] = useState<"cart" | "details">("cart");

  useEffect(() => {
    if (drawerOpen) void refresh();
  }, [drawerOpen, refresh]);

  const lines = items.filter((i) => i.available);
  // La prochaine ouverture repart du panier.
  const close = () => {
    setStep("cart");
    closeDrawer();
  };

  return (
    <Sheet open={drawerOpen} onClose={close} title={step === "cart" ? `Mon panier (${count})` : "Livraison"}>
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 py-16 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-white/5 text-gold">
            <BagIcon width={34} height={34} />
          </span>
          <p className="text-muted">Votre panier est encore vide.</p>
          <Link href="/boutique" onClick={close} className="btn btn-gold">
            Découvrir la boutique
          </Link>
        </div>
      ) : step === "cart" ? (
        <div className="space-y-4">
          <CartLines onNavigate={close} />
          <dl className="space-y-2 rounded-3xl bg-white/[0.04] p-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Sous-total</dt>
              <dd className="font-bold">{formatPrice(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Livraison (48 h)</dt>
              <dd className="font-bold text-aqua">Gratuite</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
              <dt className="font-bold">Total</dt>
              <dd className="font-display text-2xl font-bold text-gold">{formatPrice(total)}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-wa w-full" disabled={!lines.length} onClick={() => setStep("details")}>
            <WhatsAppIcon /> Commander via WhatsApp
          </button>
          <div className="flex items-center justify-between gap-2 text-sm">
            <button type="button" onClick={close} className="min-h-11 font-bold text-cream/90 hover:text-gold">
              Continuer mes achats
            </button>
            <button type="button" onClick={clear} className="min-h-11 text-muted hover:text-rose-300">
              Vider le panier
            </button>
          </div>
          <Link href="/panier" onClick={close} className="block text-center text-xs text-muted underline underline-offset-4">
            Voir le panier en pleine page
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <button type="button" onClick={() => setStep("cart")} className="flex min-h-10 items-center gap-1 text-sm font-bold text-muted hover:text-cream">
            <ChevronLeftIcon width={16} height={16} /> Retour au panier
          </button>
          <CheckoutForm
            lines={lines}
            settings={settings}
            onClear={() => {
              clear();
              close();
            }}
          />
        </div>
      )}
    </Sheet>
  );
}
