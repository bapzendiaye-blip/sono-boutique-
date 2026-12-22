"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { useCart } from "@/components/cart/CartProvider";
import { BottomNav } from "@/components/site/BottomNav";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { SearchOverlay } from "@/components/site/SearchOverlay";
import { ClickEffects } from "@/components/ui/Effects";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import type { Category, ShopSettings } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

function CartToast() {
  const { toast, openDrawer } = useCart();
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-auto lg:top-22 lg:justify-end lg:px-6" role="status">
      <div key={toast.id} className="animate-fade-up glass pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-3xl !bg-night/95 p-2.5">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl bg-tile">
          {toast.image && <Image src={toast.image} alt="" fill sizes="48px" className="object-contain" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-xs font-bold text-aqua">
            <CheckIcon width={14} height={14} /> Ajouté au panier
          </span>
          <span className="block truncate text-sm font-bold">{toast.name}</span>
        </span>
        <button type="button" onClick={openDrawer} className="btn btn-gold !min-h-10 !px-4 !text-xs">
          Voir
        </button>
      </div>
    </div>
  );
}

export function SiteChrome({
  children,
  settings,
  categories,
}: {
  children: ReactNode;
  settings: ShopSettings;
  categories: Category[];
}) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <>{children}</>;

  return (
    <>
      <ClickEffects />
      <a href="#contenu" className="sr-only z-[90] rounded-full bg-gold px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Aller au contenu
      </a>
      <Header settings={settings} categories={categories} />
      <main id="contenu" className="min-h-[70vh]">
        {children}
      </main>
      <Footer settings={settings} categories={categories} />
      <BottomNav whatsapp={settings.whatsapp} />
      <a
        href={whatsappUrl(settings.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        className="group fixed bottom-6 right-6 z-40 hidden items-center gap-3 lg:flex"
        aria-label="Écrire sur WhatsApp"
      >
        <span className="glass translate-x-2 rounded-full px-4 py-2 text-sm font-bold opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">
          Une question ?
        </span>
        <span className="relative grid size-15 place-items-center rounded-full bg-wa text-[#04240f] shadow-[0_14px_40px_-8px_rgba(37,211,102,0.8)] transition group-hover:scale-110 group-hover:brightness-110">
          <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-wa" />
          <WhatsAppIcon width={30} height={30} />
        </span>
      </a>
      <CartDrawer settings={settings} />
      <SearchOverlay />
      <CartToast />
    </>
  );
}
