import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ArrowRightIcon, PlayIcon } from "@/components/ui/icons";
import { EDITORIAL_VIDEOS, LOOK_PHOTOS, PEXELS_LICENSE } from "@/lib/editorial";

export const metadata: Metadata = {
  title: "Sources & crédits",
  description: "Auteurs, liens et licence des photos et vidéos d’inspiration utilisées dans le lookbook bachir.dss.",
};

export default function SourcesPage() {
  return (
    <div className="shell pt-26 md:pt-32">
      <p className="eyebrow">Transparence</p>
      <h1 className="mt-2 text-4xl font-extrabold md:text-6xl">Sources & crédits</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Les visuels du lookbook sont des inspirations. Ils ne représentent pas des articles en vente et n’impliquent aucune collaboration avec les personnes photographiées. Les photos de vos produits restent celles du catalogue.
      </p>

      <div className="glass mt-8 rounded-[2rem] p-6 md:p-8">
        <p className="eyebrow">Licence Pexels</p>
        <h2 className="mt-2 text-2xl font-bold">Des ressources utilisables sur un site commercial</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
          Les photos et vidéos ci-dessous sont diffusées sous licence Pexels, qui autorise l’usage commercial et les adaptations. L’attribution n’est pas obligatoire, mais les auteurs sont crédités ici. Les visuels ne sont pas revendiqués comme contenus exclusifs de la boutique, ni utilisés comme marque ou témoignage.
        </p>
        <a href={PEXELS_LICENSE} target="_blank" rel="noopener noreferrer" className="btn btn-glass mt-5 !min-h-11 !text-xs">
          Consulter la licence complète <ArrowRightIcon width={16} height={16} />
        </a>
      </div>

      <section className="mt-14" aria-labelledby="photo-sources">
        <h2 id="photo-sources" className="text-3xl font-bold">Photographies</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {LOOK_PHOTOS.map((photo) => (
            <a key={photo.id} href={photo.source} target="_blank" rel="noopener noreferrer" className="glass group flex items-center gap-4 rounded-3xl p-3 transition hover:border-gold/40 hover:bg-white/[0.07]">
              <span className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-2xl bg-tile">
                <Image src={photo.src} alt="" fill sizes="64px" className="object-cover transition duration-500 group-hover:scale-110" style={{ objectPosition: photo.position }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{photo.title}</span>
                <span className="mt-1 block text-xs text-muted">{photo.author} · Pexels</span>
                <span className="mt-1 block text-xs text-gold">Voir la source ↗</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="video-sources">
        <h2 id="video-sources" className="text-3xl font-bold">Vidéos</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {EDITORIAL_VIDEOS.map((video) => (
            <a key={video.id} href={video.source} target="_blank" rel="noopener noreferrer" className="glass group overflow-hidden rounded-3xl transition hover:border-gold/40 hover:bg-white/[0.07]">
              <span className="relative block aspect-video overflow-hidden bg-tile">
                <Image src={video.poster} alt="" fill sizes="(max-width: 640px) 100vw, 360px" className="object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 grid place-items-center bg-black/25 text-white"><PlayIcon /></span>
              </span>
              <span className="block p-4">
                <span className="block font-bold">{video.title}</span>
                <span className="mt-1 block text-xs text-muted">{video.author} · Pexels · HD</span>
                <span className="mt-2 block text-xs font-bold text-gold">Voir la source ↗</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/#lookbook" className="btn btn-gold">Revenir au lookbook</Link>
        <Link href="/boutique" className="btn btn-glass">Voir la boutique</Link>
      </div>
    </div>
  );
}
