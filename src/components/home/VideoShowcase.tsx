"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { ExpandIcon, PauseIcon, PlayIcon, VolumeIcon } from "@/components/ui/icons";

function time(value: number) {
  if (!Number.isFinite(value)) return "00:00";
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(Math.floor(value % 60)).padStart(2, "0")}`;
}

/**
 * Vidéo à la demande : aucune requête média avant le premier clic.
 * Les vidéos du vendeur et les vidéos éditoriales utilisent le même lecteur.
 */
export function VideoShowcase({ src, poster, label }: { src: string; poster: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState(false);
  const [fullscreenActive, setFullscreenActive] = useState(false);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) node.pause();
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const play = () => {
    const node = video.current;
    if (!node) return;
    setError(false);
    if (!started) {
      node.src = src;
      setStarted(true);
    }
    node.play().catch(() => {
      setPlaying(false);
      setError(true);
    });
  };

  const toggle = () => {
    const node = video.current;
    if (!node) return;
    if (node.paused) play();
    else node.pause();
  };

  useEffect(() => {
    const changed = () => setFullscreenActive(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);

  const fullscreen = async () => {
    const node = video.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (frame.current?.requestFullscreen) await frame.current.requestFullscreen();
      else if ("webkitEnterFullscreen" in node) (node as HTMLVideoElement & { webkitEnterFullscreen: () => void }).webkitEnterFullscreen();
    } catch {
      /* Le navigateur peut refuser le plein écran en mode intégré. */
    }
  };

  const button = "grid size-11 shrink-0 place-items-center rounded-full transition hover:scale-110 hover:bg-white/15 active:scale-95";

  return (
    <div ref={frame} className="group relative aspect-video overflow-hidden rounded-[1.75rem] bg-night ring-1 ring-white/10 md:rounded-[2rem] [&:fullscreen]:h-dvh [&:fullscreen]:w-screen [&:fullscreen]:rounded-none">
      {poster && !started && (
        <Image src={poster} alt="" fill sizes="(max-width: 768px) 100vw, 800px" className="object-cover transition duration-700 group-hover:scale-[1.025]" />
      )}
      <video
        ref={video}
        poster={poster || undefined}
        muted={muted}
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onError={() => started && setError(true)}
        onClick={toggle}
        className={`h-full w-full cursor-pointer object-contain ${started ? "opacity-100" : "opacity-0"}`}
        aria-label={label}
        tabIndex={-1}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" aria-hidden />

      {!playing && (
        <button type="button" onClick={toggle} className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-ink/35 text-cream backdrop-blur-md transition hover:scale-110 hover:border-gold hover:bg-gold hover:text-ink sm:size-20" aria-label={`Lire : ${label}`}>
          <PlayIcon width={27} height={27} />
        </button>
      )}
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
        <p className="mb-2 max-w-[80%] text-xs font-extrabold uppercase tracking-[0.12em] text-cream sm:text-sm">{label}</p>
        <div className="flex items-center gap-1 rounded-full bg-ink/70 px-1 backdrop-blur-md sm:gap-2 sm:px-2">
          <button type="button" onClick={toggle} className={button} aria-label={playing ? "Mettre la vidéo en pause" : "Lire la vidéo"}>
            {playing ? <PauseIcon width={17} height={17} /> : <PlayIcon width={17} height={17} />}
          </button>
          <span className="hidden text-[0.65rem] font-bold tabular-nums text-cream/80 sm:block">{time(position)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(position, duration || 1)}
            disabled={!started || !duration}
            aria-label="Position de la vidéo"
            onChange={(event) => {
              if (video.current) video.current.currentTime = Number(event.target.value);
              setPosition(Number(event.target.value));
            }}
            className="h-1 min-w-0 flex-1 cursor-pointer accent-[#f2c572] disabled:opacity-50"
          />
          <span className="text-[0.65rem] font-bold tabular-nums text-cream/80">{duration ? time(duration) : "HD"}</span>
          <button type="button" onClick={() => setMuted((v) => !v)} className={button} aria-label={muted ? "Activer le son" : "Couper le son"}>
            <VolumeIcon muted={muted} width={18} height={18} />
          </button>
          <button type="button" onClick={() => void fullscreen()} className={button} aria-label={fullscreenActive ? "Quitter le plein écran" : "Plein écran"}>
            <ExpandIcon width={17} height={17} />
          </button>
        </div>
      </div>
      {error && (
        <div role="alert" className="absolute inset-x-3 top-3 rounded-2xl bg-ink/85 p-3 text-center text-xs text-cream backdrop-blur">
          Lecture indisponible. <button type="button" onClick={() => { if (video.current) video.current.load(); play(); }} className="font-bold text-gold underline">Réessayer</button>
          {" · "}<a href={src} target="_blank" rel="noopener noreferrer" className="font-bold text-gold underline">Ouvrir la vidéo ↗</a>
        </div>
      )}
    </div>
  );
}
