"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/product/ProductCard";
import { CloseIcon, FilterIcon, SearchIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/Sheet";
import { hasPromo, normalizeText, unitPrice, type Category, type Product } from "@/lib/shop";

const PAGE = 24;
const SORTS = [
  ["new", "Nouveautés"],
  ["popular", "Populaires"],
  ["price-asc", "Prix croissant"],
  ["price-desc", "Prix décroissant"],
] as const;

export function CatalogExplorer({
  products,
  categories,
  lockedCategory,
}: {
  products: Product[];
  categories: Category[];
  lockedCategory?: string;
}) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(lockedCategory ?? params.get("categorie") ?? "");
  const [min, setMin] = useState(params.get("min") ?? "");
  const [max, setMax] = useState(params.get("max") ?? "");
  const [inStock, setInStock] = useState(params.get("dispo") === "1");
  const [promoOnly, setPromoOnly] = useState(params.get("promo") === "1");
  const [sort, setSort] = useState(params.get("tri") ?? "new");
  const [panel, setPanel] = useState(false);
  const deferredQuery = useDeferredValue(query);

  // Une nouvelle recherche depuis l'en-tête met à jour le champ.
  const urlQuery = params.get("q");
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);
    if (urlQuery !== null) setQuery(urlQuery);
  }

  // Le nombre d'articles affichés repart de zéro quand les filtres changent.
  const signature = JSON.stringify([query, category, min, max, inStock, promoOnly, sort]);
  const [page, setPage] = useState({ signature, count: PAGE });
  const visible = page.signature === signature ? page.count : PAGE;

  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (category && !lockedCategory) next.set("categorie", category);
    if (min) next.set("min", min);
    if (max) next.set("max", max);
    if (inStock) next.set("dispo", "1");
    if (promoOnly) next.set("promo", "1");
    if (sort !== "new") next.set("tri", sort);
    const search = next.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }, [query, category, min, max, inStock, promoOnly, sort, lockedCategory]);

  const results = useMemo(() => {
    const q = normalizeText(deferredQuery.trim());
    const list = products.filter((p) => {
      const price = unitPrice(p);
      return (
        (!q || normalizeText(`${p.name} ${p.category?.name ?? ""}`).includes(q)) &&
        (!category || p.category?.slug === category) &&
        (!min || price >= Number(min)) &&
        (!max || price <= Number(max)) &&
        (!inStock || p.available) &&
        (!promoOnly || hasPromo(p))
      );
    });
    if (sort === "price-asc") return list.sort((a, b) => unitPrice(a) - unitPrice(b));
    if (sort === "price-desc") return list.sort((a, b) => unitPrice(b) - unitPrice(a));
    if (sort === "popular") return list.sort((a, b) => Number(b.popular) - Number(a.popular));
    return list;
  }, [products, deferredQuery, category, min, max, inStock, promoOnly, sort]);

  const emptyAisle = Boolean(lockedCategory) && !products.some((p) => p.category?.slug === lockedCategory);
  const activeFilters = [min, max, inStock, promoOnly].filter(Boolean).length;
  const reset = () => {
    setQuery("");
    if (!lockedCategory) setCategory("");
    setMin("");
    setMax("");
    setInStock(false);
    setPromoOnly(false);
    setSort("new");
  };

  const chip = (active: boolean) =>
    `relative shrink-0 overflow-hidden rounded-full border px-4 min-h-11 inline-flex items-center gap-1.5 text-sm font-bold transition hover:scale-[1.04] ${
      active ? "border-gold bg-gold text-ink" : "border-white/12 bg-white/5 text-cream hover:border-gold/50"
    }`;

  const toggle = (label: string, checked: boolean, onChange: (v: boolean) => void) => (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-semibold">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-7 w-12 rounded-full bg-white/10 transition after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-cream after:transition-all peer-checked:bg-gold peer-checked:after:left-6 peer-focus-visible:ring-2 peer-focus-visible:ring-gold" />
    </label>
  );

  const filters = (
    <div className="space-y-5">
      <div>
        <p className="eyebrow mb-2">Prix (FCFA)</p>
        <div className="flex items-center gap-2">
          <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="Min" className="field !rounded-xl" aria-label="Prix minimum" />
          <span className="text-muted">–</span>
          <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="Max" className="field !rounded-xl" aria-label="Prix maximum" />
        </div>
      </div>
      <div>
        {toggle("Disponibles uniquement", inStock, setInStock)}
        {toggle("En promotion", promoOnly, setPromoOnly)}
      </div>
      <button type="button" onClick={reset} className="btn btn-glass w-full">
        Réinitialiser
      </button>
    </div>
  );

  return (
    <div className="shell">
      <div className="flex gap-2">
        <label className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher par nom…" className="field !rounded-full !pl-12" aria-label="Rechercher un produit par nom" />
        </label>
        <button type="button" onClick={() => setPanel(true)} className="btn btn-glass !px-4 lg:hidden" aria-label="Filtres">
          <FilterIcon />
          {activeFilters > 0 && <span className="grid size-5 place-items-center rounded-full bg-gold text-[0.65rem] text-ink">{activeFilters}</span>}
        </button>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="field hidden !w-auto !rounded-full md:block" aria-label="Trier">
          {SORTS.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
        {lockedCategory ? (
          <>
            <Link href="/boutique" className={chip(false)}>Tout</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/categorie/${c.slug}`} className={chip(c.slug === lockedCategory)} data-ripple>
                {c.name}
              </Link>
            ))}
          </>
        ) : (
          <>
            <button type="button" onClick={() => setCategory("")} className={chip(!category)} data-ripple>Tout</button>
            {categories.map((c) => (
              <button key={c.id} type="button" onClick={() => setCategory(c.slug === category ? "" : c.slug)} className={chip(c.slug === category)} aria-pressed={c.slug === category} data-ripple>
                {c.name} <span className="text-xs opacity-60">{c.count}</span>
              </button>
            ))}
          </>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block">
          <div className="glass sticky top-24 rounded-3xl p-5">{filters}</div>
        </aside>
        <div>
          <p className="mb-4 flex items-center gap-3 text-sm text-muted" aria-live="polite">
            {results.length} produit{results.length > 1 ? "s" : ""}
            {(activeFilters > 0 || query) && (
              <button type="button" onClick={reset} className="flex items-center gap-1 font-bold text-gold">
                <CloseIcon width={14} height={14} /> Effacer
              </button>
            )}
          </p>
          {results.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-5 xl:grid-cols-3">
              {results.slice(0, visible).map((p, i) => (
                <div key={`${p.id}-${category}-${sort}`} className="animate-fade-up" style={{ animationDelay: `${(i % 6) * 50}ms` }}>
                  <ProductCard product={p} priority={i < 2} />
                </div>
              ))}
            </div>
          ) : (
            <div className="glass rounded-3xl p-10 text-center">
              <p className="font-display text-2xl font-bold">{emptyAisle ? "Bientôt disponible" : "Aucun résultat"}</p>
              <p className="mt-2 text-muted">
                {emptyAisle ? "De nouveaux articles arrivent dans ce rayon." : "Essayez un autre mot ou retirez des filtres."}
              </p>
              {emptyAisle ? (
                <Link href="/boutique" className="btn btn-gold mt-5">Voir toute la boutique</Link>
              ) : (
                <button type="button" onClick={reset} className="btn btn-gold mt-5">Tout afficher</button>
              )}
            </div>
          )}
          {results.length > visible && (
            <div className="mt-10 text-center">
              <button type="button" onClick={() => setPage({ signature, count: visible + PAGE })} className="btn btn-glass">
                Voir plus de produits
              </button>
            </div>
          )}
        </div>
      </div>

      <Sheet open={panel} onClose={() => setPanel(false)} title="Filtrer et trier">
        <div className="mb-5">
          <p className="eyebrow mb-2">Trier par</p>
          <div className="grid grid-cols-2 gap-2">
            {SORTS.map(([value, label]) => (
              <button key={value} type="button" onClick={() => setSort(value)} className={`${chip(sort === value)} justify-center`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {filters}
        <button type="button" onClick={() => setPanel(false)} className="btn btn-gold mt-3 w-full">
          Voir {results.length} résultat{results.length > 1 ? "s" : ""}
        </button>
      </Sheet>
    </div>
  );
}
