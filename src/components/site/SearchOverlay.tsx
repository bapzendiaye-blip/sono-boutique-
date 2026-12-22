"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { formatPrice, normalizeText, unitPrice, type ProductSummary } from "@/lib/shop";

export function SearchOverlay() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<ProductSummary[] | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const show = () => {
      setQuery("");
      setOpen(true);
      fetch("/api/products", { cache: "no-store" })
        .then((r) => r.json())
        .then(setProducts)
        .catch(() => setProducts([]));
    };
    window.addEventListener("bdss:search", show);
    return () => window.removeEventListener("bdss:search", show);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  const q = normalizeText(query.trim());
  const results = (products ?? [])
    .filter((p) => !q || normalizeText(`${p.name} ${p.category}`).includes(q))
    .slice(0, 8);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setOpen(false);
    router.push(query.trim() ? `/boutique?q=${encodeURIComponent(query.trim())}` : "/boutique");
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-[75] overflow-y-auto bg-ink/92 px-4 pb-16 pt-6 backdrop-blur-2xl" role="dialog" aria-modal="true" aria-label="Recherche">
      <div className="mx-auto max-w-2xl">
        <form onSubmit={submit} className="flex items-center gap-2">
          <label className="relative flex-1">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gold" />
            <input
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit…"
              className="field !min-h-14 !rounded-full !pl-12"
              type="search"
              enterKeyHint="search"
              aria-label="Rechercher un produit par nom"
            />
          </label>
          <button type="button" onClick={() => setOpen(false)} className="grid size-12 shrink-0 place-items-center rounded-full bg-white/8 transition hover:rotate-90" aria-label="Fermer la recherche">
            <CloseIcon />
          </button>
        </form>

        <p className="eyebrow mb-3 mt-8">{q ? `${results.length} résultat(s)` : "Suggestions"}</p>
        {products === null ? (
          <p className="text-muted">Chargement…</p>
        ) : results.length === 0 ? (
          <p className="text-muted">Aucun produit ne correspond à « {query} ».</p>
        ) : (
          <ul className="space-y-2">
            {results.map((p, i) => (
              <li key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 35}ms` }}>
                <Link href={`/produit/${p.slug}`} onClick={() => setOpen(false)} data-ripple className="glass group relative flex items-center gap-3 overflow-hidden rounded-3xl p-2 transition hover:bg-white/10">
                  <span className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-2xl bg-tile">
                    {p.image && <Image src={p.image} alt="" fill sizes="64px" className="object-contain transition group-hover:scale-110" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{p.name}</span>
                    <span className="text-xs text-muted">{p.category}</span>
                  </span>
                  <span className="pr-3 text-sm font-extrabold text-gold">{formatPrice(unitPrice(p))}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
