"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import { photoHighResolution, type LookPhoto } from "@/lib/editorial";

export function PhotoLightbox({
  photo,
  index,
  total,
  onPrevious,
  onNext,
  onClose,
}: {
  photo: LookPhoto;
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.documentElement.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onPrevious();
      if (event.key === "ArrowRight") onNext();
      if (event.key !== "Tab") return;
      const focusable = panel.current?.querySelectorAll<HTMLElement>("button, a[href]");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrevious, onNext]);

  const arrow = "grid size-12 place-items-center rounded-full border border-white/15 bg-ink/75 text-cream backdrop-blur transition hover:scale-105 hover:bg-gold hover:text-ink";

  return createPortal(
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      tabIndex={-1}
      className="animate-fade-in fixed inset-0 z-[85] flex flex-col bg-ink/97 outline-none backdrop-blur-2xl"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <div>
          <p className="eyebrow">Lookbook · inspiration</p>
          <p className="mt-1 text-sm font-bold">{index + 1} / {total}</p>
        </div>
        <button type="button" onClick={onClose} className={arrow} aria-label="Fermer la photo">
          <CloseIcon />
        </button>
      </div>
      <div
        className="relative min-h-0 flex-1 touch-pinch-zoom"
        onTouchStart={(event) => { startX.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          if (startX.current === null) return;
          const distance = (event.changedTouches[0]?.clientX ?? startX.current) - startX.current;
          if (Math.abs(distance) > 60) distance > 0 ? onPrevious() : onNext();
          startX.current = null;
        }}
      >
        <div key={photo.id} className="absolute inset-0">
          {/* Vignette déjà mise en cache dans le lookbook : affichage immédiat. */}
          <Image
            src={photo.src}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 767px) 48vw, 300px"
            className="object-contain px-3 sm:px-20"
          />
          <Image
            src={photoHighResolution(photo.src)}
            alt={photo.alt}
            fill
            sizes="(max-width: 768px) 100vw, 85vw"
            priority
            onLoad={(event) => { event.currentTarget.style.opacity = "1"; }}
            className="object-contain px-3 opacity-0 transition-opacity duration-500 sm:px-20"
          />
        </div>
        <button type="button" onClick={onPrevious} className={`${arrow} absolute left-3 top-1/2 -translate-y-1/2 sm:left-8`} aria-label="Photo précédente">
          <ChevronLeftIcon />
        </button>
        <button type="button" onClick={onNext} className={`${arrow} absolute right-3 top-1/2 -translate-y-1/2 sm:right-8`} aria-label="Photo suivante">
          <ChevronRightIcon />
        </button>
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 px-5 py-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <div>
          <h3 className="text-lg font-bold">{photo.title}</h3>
          <p className="text-sm text-muted">{photo.subtitle}</p>
        </div>
        <a href={photo.source} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-gold underline decoration-gold/50 underline-offset-4">
          {photo.author} · Pexels ↗
        </a>
      </div>
    </div>,
    document.body,
  );
}
