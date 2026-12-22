"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Onde lumineuse au clic/toucher sur les boutons et cartes. */
export function ClickEffects() {
  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      const host = (event.target as Element | null)?.closest<HTMLElement>(".btn, [data-ripple]");
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.2;
      const wave = document.createElement("span");
      wave.className = "ripple-wave";
      wave.style.width = wave.style.height = `${size}px`;
      wave.style.left = `${event.clientX - rect.left - size / 2}px`;
      wave.style.top = `${event.clientY - rect.top - size / 2}px`;
      wave.style.zIndex = "30";
      host.appendChild(wave);
      window.setTimeout(() => wave.remove(), 750);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}

/** Apparition douce à l'arrivée dans l'écran (le contenu reste visible sans JavaScript). */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || node.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    node.style.opacity = "0";
    node.style.transform = "translateY(28px)";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.style.transition = `opacity .7s ease ${delay}ms, transform .7s cubic-bezier(.2,.7,.2,1) ${delay}ms`;
        node.style.opacity = "1";
        node.style.transform = "none";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
