import Image from "next/image";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/ui/icons";
import { LOOK_PHOTOS } from "@/lib/editorial";

/** Petit lien visuel vers le lookbook, sans modifier le parcours d'achat. */
export function EditorialTeaser() {
  return (
    <Link
      href="#lookbook"
      className="group mt-6 inline-flex max-w-full items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-4 transition hover:border-gold/40 hover:bg-white/[0.07]"
    >
      <span className="flex -space-x-3 pr-1" aria-hidden>
        {LOOK_PHOTOS.slice(0, 3).map((p) => (
          <span key={p.id} className="relative size-11 overflow-hidden rounded-full border-2 border-ink bg-tile transition duration-300 group-hover:translate-y-[-2px]">
            <Image src={p.src} alt="" fill sizes="44px" className="object-cover" style={{ objectPosition: p.position }} />
          </span>
        ))}
      </span>
      <span>
        <span className="block text-xs font-extrabold text-cream">L’élégance masculine</span>
        <span className="block text-[0.65rem] font-bold uppercase tracking-[0.12em] text-gold">Explorer le lookbook</span>
      </span>
      <ArrowRightIcon width={17} height={17} className="shrink-0 text-gold transition group-hover:translate-x-1" />
    </Link>
  );
}
