"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { flyToCart, useCart } from "@/components/cart/CartProvider";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  ResetIcon,
} from "@/components/ui/icons";
import { formatPrice, unitPrice, type ProductSummary } from "@/lib/shop";

import type { ShowroomApi } from "./showroom-scene";

function Control({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ripple
      aria-label={label}
      title={label}
      className="relative grid size-11 place-items-center overflow-hidden rounded-full text-cream transition hover:scale-110 hover:bg-white/12 hover:text-gold active:scale-90"
    >
      {children}
    </button>
  );
}

export function Showroom({ products, brand }: { products: ProductSummary[]; brand: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const api = useRef<ShowroomApi | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const { add } = useCart();

  const items = useMemo(
    () =>
      products.map((p) => ({
        name: p.name,
        price: formatPrice(unitPrice(p)),
        category: p.category,
        image: p.image,
        badge: !p.available ? "Épuisé" : p.isDemo ? "Démo" : "",
      })),
    [products],
  );

  useEffect(() => {
    let cancelled = false;
    // Three.js n'est téléchargé que dans le navigateur, quand la vitrine s'affiche.
    import("./showroom-scene")
      .then(({ createShowroom }) => {
        if (cancelled || !stage.current || !tooltip.current) return;
        api.current = createShowroom({
          container: stage.current,
          tooltip: tooltip.current,
          items,
          brand,
          onHover: setHovered,
          onSelect: setSelected,
          onReady: () => setReady(true),
        });
      })
      .catch((error) => {
        console.warn("Vitrine 3D indisponible :", error);
        setFailed(true);
      });
    return () => {
      cancelled = true;
      api.current?.dispose();
      api.current = null;
      setSelected(null);
      setReady(false);
    };
  }, [items, brand]);

  useEffect(() => api.current?.setPaused(paused), [paused, ready]);

  const current = selected !== null ? products[selected] : null;
  const pointed = hovered !== null ? products[hovered] : null;
  const canAdd = Boolean(current?.available && current.variants.length <= 1);
  const addCurrent = (from: Element) => {
    if (!current) return;
    add(current, current.variants[0] ?? "", 1);
    flyToCart(from, current.image);
  };

  if (failed) {
    return (
      <div className="flex h-full items-center justify-center gap-3 px-4 lg:justify-end lg:pr-[6vw]">
        {products.slice(0, 3).map((p, i) => (
          <Link key={p.id} href={`/produit/${p.slug}`} className={`relative aspect-[4/5] w-1/3 max-w-52 overflow-hidden rounded-3xl bg-tile transition hover:scale-105 ${i === 1 ? "-translate-y-6" : ""}`}>
            {p.image && <Image src={p.image} alt={p.name} fill sizes="220px" className="object-contain" />}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div ref={stage} className="absolute inset-0" />

      {!ready && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center lg:pl-[40%]">
          <span className="size-14 animate-spin rounded-full border-2 border-white/10 border-t-gold" aria-label="Chargement de la vitrine 3D" />
        </div>
      )}

      <div ref={tooltip} className="pointer-events-none absolute left-0 top-0 z-10 opacity-0 transition-opacity duration-200" aria-hidden>
        {pointed && (
          <div className="glass whitespace-nowrap rounded-2xl !bg-night/85 px-4 py-2 text-center">
            <p className="text-sm font-bold">{pointed.name}</p>
            <p className="text-xs font-extrabold text-gold">{formatPrice(unitPrice(pointed))}</p>
          </div>
        )}
      </div>

      {ready && (
        <>
          {!current && products.length > 0 && (
            <p className="pointer-events-none absolute inset-x-0 bottom-17 z-10 text-center text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted lg:bottom-22 lg:left-[41%] lg:text-[0.7rem]">
              Glissez pour tourner · Touchez une carte
            </p>
          )}

          {current && (
            <div key={current.id} className="animate-fade-up glass absolute inset-x-3 top-1 z-20 rounded-3xl !bg-night/90 p-2.5 sm:left-auto sm:w-92 lg:right-8 lg:top-24 lg:p-3">
              <div className="flex items-center gap-3">
                <span className="relative hidden aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-2xl bg-tile sm:block lg:w-16">
                  {current.image && <Image src={current.image} alt="" fill sizes="64px" className="object-contain" />}
                </span>
                <div className="min-w-0 flex-1 pl-2 sm:pl-0">
                  <p className="hidden truncate text-[0.65rem] font-bold uppercase tracking-widest text-muted lg:block">{current.category}</p>
                  <p className="truncate font-display font-bold lg:text-lg">{current.name}</p>
                  <p className="text-sm font-extrabold text-gold lg:text-base">{formatPrice(unitPrice(current))}</p>
                </div>
                <Link href={`/produit/${current.slug}`} className="btn btn-glass !min-h-11 !px-3.5 !text-xs lg:!hidden">
                  Voir
                </Link>
                {canAdd && (
                  <button type="button" className="btn btn-gold !min-h-11 !px-3 lg:!hidden" onClick={(e) => addCurrent(e.currentTarget)} aria-label={`Ajouter ${current.name} au panier`}>
                    <PlusIcon width={17} height={17} />
                  </button>
                )}
                <button type="button" onClick={() => api.current?.clearSelection()} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/8 transition hover:rotate-90 hover:bg-white/15 lg:self-start" aria-label="Fermer">
                  <CloseIcon width={16} height={16} />
                </button>
              </div>
              <div className="mt-3 hidden grid-cols-2 gap-2 lg:grid">
                <Link href={`/produit/${current.slug}`} className="btn btn-glass !min-h-11 !px-3 !text-xs">
                  Voir le produit <ArrowRightIcon width={15} height={15} />
                </Link>
                {canAdd ? (
                  <button type="button" className="btn btn-gold !min-h-11 !px-3 !text-xs" onClick={(e) => addCurrent(e.currentTarget)}>
                    <PlusIcon width={15} height={15} /> Ajouter
                  </button>
                ) : (
                  <Link href={`/produit/${current.slug}`} className="btn btn-gold !min-h-11 !px-3 !text-xs">
                    {current.available ? "Choisir" : "Épuisé"}
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="glass absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-full !bg-night/70 p-1 lg:bottom-6 lg:left-[70%]">
            {products.length > 1 && (
              <Control label="Produit précédent" onClick={() => api.current?.step(-1)}>
                <ChevronLeftIcon />
              </Control>
            )}
            <Control label={paused ? "Reprendre l'animation" : "Mettre en pause"} onClick={() => setPaused((v) => !v)}>
              {paused ? <PlayIcon width={16} height={16} /> : <PauseIcon width={16} height={16} />}
            </Control>
            <Control label="Zoom arrière" onClick={() => api.current?.zoom(1.18)}>
              <MinusIcon width={17} height={17} />
            </Control>
            <Control label="Zoom avant" onClick={() => api.current?.zoom(0.84)}>
              <PlusIcon width={17} height={17} />
            </Control>
            <Control label="Réinitialiser la vue" onClick={() => api.current?.reset()}>
              <ResetIcon width={17} height={17} />
            </Control>
            {products.length > 1 && (
              <Control label="Produit suivant" onClick={() => api.current?.step(1)}>
                <ChevronRightIcon />
              </Control>
            )}
          </div>
        </>
      )}
    </div>
  );
}
