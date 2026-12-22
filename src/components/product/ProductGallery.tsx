"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";

import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExpandIcon, PlayIcon } from "@/components/ui/icons";
import type { MediaItem } from "@/lib/shop";

export function ProductGallery({ media, name }: { media: MediaItem[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);

  const go = (next: number) => {
    const el = track.current;
    if (!el) return;
    const target = (next + media.length) % media.length;
    el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
    setIndex(target);
  };

  // Une vidéo quittée est mise en pause.
  useEffect(() => {
    track.current?.querySelectorAll("video").forEach((video) => {
      if (video.dataset.slide !== String(index)) video.pause();
    });
  }, [index]);

  useEffect(() => {
    if (!lightbox) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox]);

  const follow = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    event.currentTarget.style.setProperty("--y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
  };

  if (!media.length) {
    return <div className="grid aspect-[4/5] place-items-center rounded-[2rem] bg-tile font-display text-2xl text-ink/40">{name}</div>;
  }

  const arrow = "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-ink/70 text-cream backdrop-blur transition hover:scale-110 hover:bg-ink";

  return (
    <div>
      <div className="relative" data-gallery>
        <div
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            const next = Math.round(el.scrollLeft / el.clientWidth);
            if (next !== index) setIndex(next);
          }}
          className="scrollbar-none flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto rounded-[2rem] bg-tile ring-1 ring-white/10"
        >
          {media.map((item, i) => (
            <div key={`${item.url}-${i}`} className="relative h-full w-full shrink-0 snap-center overflow-hidden">
              {item.type === "video" ? (
                <video
                  data-slide={i}
                  src={item.url}
                  poster={item.poster}
                  controls
                  playsInline
                  preload={i === index ? "metadata" : "none"}
                  className="h-full w-full bg-black object-contain"
                  aria-label={`Vidéo de ${name}`}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setLightbox(item.url)}
                  onMouseMove={follow}
                  className="group relative block h-full w-full cursor-zoom-in"
                  aria-label={`Agrandir la photo ${i + 1} de ${name}`}
                >
                  {item.url.startsWith("/api/") && (
                    <Image src={item.url} alt="" aria-hidden fill sizes="(max-width: 1024px) 100vw, 600px" className="scale-125 object-cover opacity-55 blur-2xl" />
                  )}
                  <Image
                    src={item.url}
                    alt={`${name} — photo ${i + 1}`}
                    fill
                    priority={i === 0}
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="object-contain transition-transform duration-500 ease-out [transform-origin:var(--x,50%)_var(--y,50%)] group-hover:scale-[1.6]"
                  />
                  <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-ink/70 text-cream backdrop-blur">
                    <ExpandIcon width={17} height={17} />
                  </span>
                </button>
              )}
            </div>
          ))}
        </div>
        {media.length > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} className={`${arrow} left-3`} aria-label="Média précédent">
              <ChevronLeftIcon />
            </button>
            <button type="button" onClick={() => go(index + 1)} className={`${arrow} right-3`} aria-label="Média suivant">
              <ChevronRightIcon />
            </button>
            <span className="absolute left-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-bold backdrop-blur">
              {index + 1} / {media.length}
            </span>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div className="scrollbar-none mt-3 flex gap-2.5 overflow-x-auto p-1">
          {media.map((item, i) => {
            const thumb = item.type === "video" ? item.poster : item.url;
            return (
              <button
                key={`${item.url}-thumb-${i}`}
                type="button"
                onClick={() => go(i)}
                aria-label={item.type === "video" ? "Voir la vidéo" : `Voir la photo ${i + 1}`}
                aria-current={i === index}
                className={`relative aspect-[4/5] w-18 shrink-0 overflow-hidden rounded-2xl bg-tile transition hover:brightness-110 ${
                  i === index ? "ring-2 ring-gold ring-offset-2 ring-offset-ink" : "opacity-60 hover:opacity-100"
                }`}
              >
                {thumb && <Image src={thumb} alt="" fill sizes="80px" className={item.type === "video" ? "object-cover" : "object-contain"} />}
                {item.type === "video" && (
                  <span className="absolute inset-0 grid place-items-center bg-black/25 text-white">
                    <PlayIcon />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {lightbox && createPortal(
        <div className="animate-fade-in fixed inset-0 z-[80] bg-ink/97" role="dialog" aria-modal="true" aria-label={name}>
          <button type="button" onClick={() => setLightbox(null)} className="absolute right-4 top-4 z-10 grid size-12 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Fermer">
            <CloseIcon />
          </button>
          <div className="relative h-full w-full touch-pinch-zoom" onClick={() => setLightbox(null)}>
            <Image src={lightbox} alt={name} fill sizes="100vw" className="object-contain p-4" />
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
