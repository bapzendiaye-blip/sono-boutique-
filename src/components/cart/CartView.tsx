"use client";

import Link from "next/link";
import { useEffect } from "react";

import { CartLines } from "@/components/cart/CartLines";
import { useCart } from "@/components/cart/CartProvider";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { BagIcon, ChevronLeftIcon } from "@/components/ui/icons";
import { formatPrice, type ShopSettings } from "@/lib/shop";

export function CartView({ settings }: { settings: ShopSettings }) {
  const { ready, items, total, clear, refresh } = useCart();

  useEffect(() => {
    if (ready) void refresh();
  }, [ready, refresh]);

  if (!ready) return <div className="h-60 animate-pulse rounded-3xl bg-white/5" aria-label="Chargement du panier" />;

  if (!items.length) {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-[2rem] px-6 py-16 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-white/5 text-gold">
          <BagIcon width={34} height={34} />
        </span>
        <p className="font-display text-2xl font-bold">Votre panier est vide</p>
        <Link href="/boutique" className="btn btn-gold">Découvrir la boutique</Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_26rem]">
      <div>
        <CartLines />
        <div className="mt-4 flex items-center justify-between">
          <Link href="/boutique" className="flex min-h-11 items-center gap-1 text-sm font-bold hover:text-gold">
            <ChevronLeftIcon width={16} height={16} /> Continuer mes achats
          </Link>
          <button type="button" onClick={clear} className="min-h-11 text-sm text-muted hover:text-rose-300">
            Vider le panier
          </button>
        </div>
      </div>
      <div className="glass rounded-[2rem] p-5 lg:sticky lg:top-24">
        <h2 className="text-xl font-bold">Récapitulatif</h2>
        <dl className="mb-5 mt-4 space-y-2 border-b border-white/10 pb-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Sous-total</dt>
            <dd className="font-bold">{formatPrice(total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Livraison (48 h)</dt>
            <dd className="font-bold text-aqua">Gratuite</dd>
          </div>
        </dl>
        <CheckoutForm lines={items.filter((i) => i.available)} settings={settings} onClear={clear} />
      </div>
    </div>
  );
}
