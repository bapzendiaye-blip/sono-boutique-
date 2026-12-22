"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { VideoShowcase } from "@/components/home/VideoShowcase";
import { Reveal } from "@/components/ui/Effects";
import { ArrowRightIcon, PlayIcon } from "@/components/ui/icons";
import { EDITORIAL_VIDEOS, type EditorialVideo } from "@/lib/editorial";
import type { ShopSettings } from "@/lib/shop";

export function VideoLibrary({ settings }: { settings: ShopSettings }) {
  const [selected, setSelected] = useState(0);
  const ownVideo = settings.videoUrl && !settings.videoUrl.startsWith("/demo/");
  const videos: (EditorialVideo & { own?: boolean })[] = [
    ...(ownVideo ? [{
      id: "boutique",
      tab: "La boutique",
      title: settings.videoTitle || `La vidéo de ${settings.brandName}`,
      description: "La présentation de la boutique, partagée par le vendeur.",
      src: settings.videoUrl,
      poster: settings.videoPoster,
      duration: "",
      author: settings.brandName,
      source: "",
      own: true,
    }] : []),
    ...EDITORIAL_VIDEOS,
  ];
  const current = videos[selected] ?? videos[0];

  return (
    <section className="shell mt-20 md:mt-28" aria-labelledby="films-title" id="videos">
      <Reveal>
        <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">L’atelier en mouvement</p>
            <h2 id="films-title" className="mt-2 text-3xl font-extrabold leading-tight md:text-5xl">L’élégance se vit aussi en vidéo.</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted md:text-base">
              Du travail de la coupe à l’essayage : observez les gestes et les détails qui donnent vie à une tenue.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/8 px-4 py-2 text-xs font-bold text-gold">
            <span className="size-1.5 rounded-full bg-gold" /> Vidéos d’inspiration · HD
          </span>
        </div>
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Reveal>
          <VideoShowcase
            key={current.id}
            src={current.src}
            poster={current.poster}
            label={current.title}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-xs text-muted">{current.description}</p>
            {current.source && (
              <a href={current.source} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs font-bold text-gold underline decoration-gold/50 underline-offset-4">
                {current.author} · Pexels ↗
              </a>
            )}
          </div>
        </Reveal>

        <div className="flex flex-col gap-3">
          {videos.map((video, index) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setSelected(index)}
              aria-pressed={index === selected}
              data-ripple
              className={`group relative flex min-h-24 items-center gap-3 overflow-hidden rounded-3xl border p-2.5 text-left transition duration-300 hover:-translate-y-0.5 ${
                index === selected ? "border-gold/60 bg-gold/8" : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/5"
              }`}
            >
              <span className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-2xl bg-tile">
                {video.poster ? (
                  <Image src={video.poster} alt="" fill sizes="96px" className="object-cover transition duration-500 group-hover:scale-110" />
                ) : <span className="grid h-full place-items-center text-ink"><PlayIcon /></span>}
                <span className="absolute inset-0 grid place-items-center bg-black/25 text-white"><PlayIcon width={18} height={18} /></span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-gold">{video.tab}{video.duration && ` · ${video.duration}`}</span>
                <span className="mt-1 block font-display text-base font-bold leading-tight">{video.title}</span>
              </span>
              <ArrowRightIcon width={17} height={17} className={`mr-1 shrink-0 transition ${index === selected ? "text-gold" : "text-muted group-hover:translate-x-1"}`} />
            </button>
          ))}
          <Link href="/sources" className="mt-auto px-2 py-3 text-xs font-bold text-muted transition hover:text-gold">
            Sources, auteurs et licences ↗
          </Link>
        </div>
      </div>

      <div className="glass mt-8 flex flex-col justify-between gap-5 rounded-[2rem] p-6 md:flex-row md:items-center md:p-8">
        <div>
          <p className="eyebrow">À propos</p>
          <h3 className="mt-2 text-2xl font-bold">{settings.brandName}, commander devient simple.</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Des articles présentés clairement, avec leur prix affiché. Vous composez votre panier, vous nous envoyez la commande, et nous la finalisons ensemble sur WhatsApp. La livraison est gratuite, sous 48 heures.
          </p>
        </div>
        <Link href="/livraison" className="btn btn-glass shrink-0 !min-h-11 !text-xs">
          Comment ça marche <ArrowRightIcon width={16} height={16} />
        </Link>
      </div>
    </section>
  );
}
