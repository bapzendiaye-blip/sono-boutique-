"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCart } from "@/components/cart/CartProvider";
import { openSearch } from "@/components/site/Header";
import { BagIcon, GridIcon, HomeIcon, SearchIcon, WhatsAppIcon } from "@/components/ui/icons";
import { whatsappUrl } from "@/lib/whatsapp";

/** Navigation tactile en bas de l'écran (mobile et tablette). */
export function BottomNav({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const item = "relative flex h-full flex-col items-center justify-center gap-0.5 text-[0.66rem] font-bold transition active:scale-90";
  const tone = (active: boolean) => (active ? "text-gold" : "text-muted");
  // Sur une fiche produit, le bouton reste à plat pour ne pas masquer la barre d'achat.
  const raised = !pathname.startsWith("/produit");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Navigation mobile">
      <div className="mx-auto grid h-16 max-w-md grid-cols-5">
        <Link href="/" className={`${item} ${tone(pathname === "/")}`}>
          <HomeIcon />
          Accueil
        </Link>
        <Link href="/boutique" className={`${item} ${tone(pathname.startsWith("/boutique") || pathname.startsWith("/categorie"))}`}>
          <GridIcon />
          Boutique
        </Link>
        <a href={whatsappUrl(whatsapp)} target="_blank" rel="noopener noreferrer" className={`${item} text-cream`} aria-label="Écrire sur WhatsApp">
          <span className={`relative grid place-items-center rounded-full bg-wa text-[#04240f] ${raised ? "-mt-7 size-14 shadow-[0_10px_30px_-6px_rgba(37,211,102,0.8)] ring-4 ring-ink" : "size-8"}`}>
            {raised && <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-wa" />}
            <WhatsAppIcon width={raised ? 28 : 19} height={raised ? 28 : 19} />
          </span>
          WhatsApp
        </a>
        <button type="button" onClick={openSearch} className={`${item} text-muted`}>
          <SearchIcon />
          Chercher
        </button>
        <button type="button" onClick={openDrawer} className={`${item} ${tone(pathname === "/panier")}`}>
          <span className="relative" data-cart-target>
            <BagIcon />
            {count > 0 && (
              <span key={count} className="animate-fade-up absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.6rem] font-extrabold text-ink">
                {count}
              </span>
            )}
          </span>
          Panier
        </button>
      </div>
    </nav>
  );
}
