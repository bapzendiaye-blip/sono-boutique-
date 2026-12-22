"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { PhotoLightbox } from "@/components/editorial/PhotoLightbox";
import { Reveal } from "@/components/ui/Effects";
import { ArrowRightIcon, ExpandIcon } from "@/components/ui/icons";
import { LOOK_CATEGORIES, LOOK_PHOTOS, type LookCategory } from "@/lib/editorial";

export function Lookbook() {
  const [filter, setFilter] = useState<LookCategory>("Tous");
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const filtered = LOOK_PHOTOS.filter((p) => filter === "Tous" || p.category === filter);
  const visible = expanded ? filtered : filtered.slice(0, 4);
  const currentIndex = filtered.findIndex((p) => p.id === selected);
  const current = filtered[currentIndex];

  const go = (direction: number) => {
    if (!filtered.length) return;
    setSelected(filtered[(currentIndex + direction + filtered.length) % filtered.length].id);
  };

  return (
    <section id="lookbook" className="shell scroll-mt-24 pt-16 md:pt-24" aria-labelledby="lookbook-title">
      <Reveal>
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Le lookbook · inspiration</p>
            <h2 id="lookbook-title" className="mt-2 text-3xl font-extrabold leading-tight md:text-5xl">
              L’élégance, dans les détails.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted md:text-base">
              Costumes croisés, bleu nuit, beige et finitions soignées. Une sélection visuelle inspirée de vos références.
            </p>
          </div>
          <Link href="/sources" className="flex min-h-11 shrink-0 items-center gap-2 text-xs font-bold text-muted transition hover:text-gold">
            Photos & crédits <ArrowRightIcon width={16} height={16} />
          </Link>
        </div>
      </Reveal>

      <div className="scrollbar-none -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0" aria-label="Filtrer les inspirations">
        {LOOK_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => { setFilter(category); setExpanded(false); }}
            aria-pressed={filter === category}
            data-ripple
            className={`relative min-h-11 shrink-0 overflow-hidden rounded-full border px-5 text-sm font-bold transition hover:scale-[1.03] ${
              filter === category ? "border-gold bg-gold text-ink" : "border-white/12 bg-white/5 text-muted hover:border-gold/50 hover:text-cream"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5" aria-live="polite">
        {visible.map((photo, index) => (
          <button
            key={`${filter}-${photo.id}`}
            type="button"
            onClick={() => setSelected(photo.id)}
            data-ripple
            className="group relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-tile text-left ring-1 ring-white/10 transition duration-500 hover:-translate-y-1.5 hover:ring-gold/60 hover:shadow-[0_24px_60px_-18px_rgba(242,197,114,0.4)] active:scale-[0.98]"
            aria-label={`Agrandir : ${photo.title}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 767px) 48vw, (max-width: 1100px) 24vw, 300px"
              loading="lazy"
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.055] group-hover:brightness-110"
              style={{ objectPosition: photo.position }}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-black/10" aria-hidden />
            <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-ink/55 px-2.5 py-1 text-[0.6rem] font-extrabold uppercase tracking-wider text-cream backdrop-blur">
              {photo.category}
            </span>
            <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-ink/55 text-cream backdrop-blur transition group-hover:scale-110 group-hover:bg-gold group-hover:text-ink">
              <ExpandIcon width={15} height={15} />
            </span>
            <span className="absolute inset-x-3 bottom-4 sm:inset-x-4">
              <span className="block font-display text-lg font-bold leading-tight text-cream sm:text-xl">{photo.title}</span>
              <span className="mt-1 hidden text-xs leading-relaxed text-cream/75 sm:block">{photo.subtitle}</span>
              <span className="mt-2 block text-[0.6rem] font-bold uppercase tracking-[0.15em] text-gold">
                {String(index + 1).padStart(2, "0")} · Voir la photo
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">Photos d’inspiration · non associées aux articles du catalogue.</p>
        {filtered.length > 4 && (
          <button type="button" onClick={() => setExpanded((v) => !v)} className="btn btn-glass !min-h-11 !text-xs">
            {expanded ? "Voir moins" : `Explorer les ${filtered.length} photos`}
            <ArrowRightIcon width={16} height={16} className={`transition ${expanded ? "rotate-[-90deg]" : ""}`} />
          </button>
        )}
      </div>

      {current && (
        <PhotoLightbox
          photo={current}
          index={currentIndex}
          total={filtered.length}
          onPrevious={() => go(-1)}
          onNext={() => go(1)}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
