"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { flyToCart, useCart } from "@/components/cart/CartProvider";
import { PlayIcon, PlusIcon } from "@/components/ui/icons";
import { discountPercent, formatPrice, hasPromo, isNewProduct, mainImage, unitPrice, type Product } from "@/lib/shop";

const SIZES = "(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 300px";

export function Badges({ product }: { product: Product }) {
  const base = "rounded-full px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-wider";
  return (
    <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1.5">
      {!product.available && <span className={`${base} bg-ink text-cream`}>Épuisé</span>}
      {hasPromo(product) && <span className={`${base} bg-rose-600 text-white`}>-{discountPercent(product)}%</span>}
      {isNewProduct(product) && <span className={`${base} bg-ink/85 text-gold`}>Nouveau</span>}
      {product.isDemo && <span className={`${base} border border-ink/15 bg-white/75 text-ink/70`}>Démo</span>}
    </div>
  );
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { add } = useCart();
  const router = useRouter();
  const image = mainImage(product);
  const second = product.media.filter((m) => m.type === "image")[1]?.url;
  const hasVideo = product.media.some((m) => m.type === "video");
  const needsChoice = product.variants.length > 1;

  const quickAdd = (event: MouseEvent<HTMLButtonElement>) => {
    if (needsChoice) {
      router.push(`/produit/${product.slug}`);
      return;
    }
    add(product, product.variants[0] ?? "", 1);
    flyToCart(event.currentTarget.closest("article")?.querySelector("[data-tile]") ?? null, image);
  };

  return (
    <article className="group relative">
      <div className="relative">
        <Link
          href={`/produit/${product.slug}`}
          data-ripple
          data-tile
          className="relative block aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-tile ring-1 ring-white/10 transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_24px_60px_-18px_rgba(242,197,114,0.45)] group-hover:ring-gold/50 active:scale-[0.98]"
          aria-label={`Voir ${product.name}`}
        >
          {image ? (
            <>
              {/* Fond flouté issu de la photo : cadrage propre quel que soit le format importé. */}
              {image.startsWith("/api/") && (
                <Image src={image} alt="" aria-hidden fill sizes={SIZES} className="scale-125 object-cover opacity-55 blur-2xl" />
              )}
              <Image
                src={image}
                alt={product.name}
                fill
                sizes={SIZES}
                priority={priority}
                className={`object-contain transition duration-700 ease-out group-hover:scale-[1.07] group-hover:brightness-[1.05] ${
                  second ? "group-hover:opacity-0" : ""
                } ${product.available ? "" : "opacity-60 grayscale"}`}
              />
              {second && (
                <Image
                  src={second}
                  alt=""
                  aria-hidden
                  fill
                  sizes={SIZES}
                  className="scale-100 object-contain opacity-0 transition duration-700 ease-out group-hover:scale-[1.05] group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <span className="grid h-full place-items-center px-4 text-center font-display text-xl font-bold text-ink/40">{product.name}</span>
          )}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0 transition-all duration-1000 group-hover:left-[130%] group-hover:opacity-100" />
          {hasVideo && (
            <span className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-ink/70 text-cream backdrop-blur" title="Vidéo disponible">
              <PlayIcon width={13} height={13} />
            </span>
          )}
          <Badges product={product} />
        </Link>
        {product.available && (
          <button
            type="button"
            onClick={quickAdd}
            data-ripple
            className="absolute bottom-2.5 right-2.5 z-10 grid size-11 place-items-center overflow-hidden rounded-full bg-ink text-cream shadow-lg transition duration-300 hover:scale-110 hover:bg-gold hover:text-ink active:scale-90"
            aria-label={needsChoice ? `Choisir les options de ${product.name}` : `Ajouter ${product.name} au panier`}
          >
            <PlusIcon />
          </button>
        )}
      </div>

      <Link href={`/produit/${product.slug}`} className="block px-1 pt-3">
        <p className="truncate text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">{product.category?.name ?? "Boutique"}</p>
        <h3 className="mt-0.5 line-clamp-2 font-sans text-[0.95rem] font-bold leading-snug tracking-normal transition group-hover:text-gold sm:text-base">
          {product.name}
        </h3>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-extrabold text-gold">{formatPrice(unitPrice(product))}</span>
          {hasPromo(product) && <span className="text-xs text-muted line-through">{formatPrice(product.price)}</span>}
        </p>
      </Link>
    </article>
  );
}
