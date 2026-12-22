"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/components/cart/CartProvider";
import { TrashIcon } from "@/components/ui/icons";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { formatPrice } from "@/lib/shop";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { items, setQty, remove } = useCart();

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.key} className="animate-fade-up flex gap-3 rounded-3xl border border-white/8 bg-white/[0.03] p-2.5">
          <Link
            href={`/produit/${item.slug}`}
            onClick={onNavigate}
            className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-2xl bg-tile sm:w-24"
          >
            {item.image && <Image src={item.image} alt={item.name} fill sizes="96px" className="object-contain" />}
          </Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link href={`/produit/${item.slug}`} onClick={onNavigate} className="block truncate font-bold hover:text-gold">
                  {item.name}
                </Link>
                <p className="text-xs text-muted">
                  {item.variant ? `${item.variant} · ` : ""}
                  {formatPrice(item.price)}
                </p>
                {!item.available && <p className="text-xs font-bold text-rose-300">Épuisé — non compté</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(item.key)}
                className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-rose-500/15 hover:text-rose-300"
                aria-label={`Supprimer ${item.name}`}
              >
                <TrashIcon width={17} height={17} />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <QuantityStepper small value={item.qty} onChange={(qty) => setQty(item.key, qty)} />
              <p className="pr-1 text-sm font-extrabold tabular-nums">{formatPrice(item.price * item.qty)}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
