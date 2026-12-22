"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { Logo } from "@/components/site/Logo";
import {
  ArrowRightIcon,
  BagIcon,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import type { Category, ShopSettings } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

export const openSearch = () => window.dispatchEvent(new Event("bdss:search"));

export function Header({ settings, categories }: { settings: ShopSettings; categories: Category[] }) {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  // Panneau ouvert, mémorisé avec la page : il se ferme seul après une navigation.
  const [opened, setOpened] = useState<{ panel: "menu" | "categories"; path: string } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const categoriesMenu = useRef<HTMLDivElement>(null);
  const menuOpen = opened?.panel === "menu" && opened.path === pathname;
  const categoriesOpen = opened?.panel === "categories" && opened.path === pathname;
  const toggle = (panel: "menu" | "categories", open: boolean) => setOpened(open ? { panel, path: pathname } : null);

  // Au toucher (tablette), un appui à côté referme la liste des catégories.
  useEffect(() => {
    if (!categoriesOpen) return;
    const outside = (event: PointerEvent) => {
      if (!categoriesMenu.current?.contains(event.target as Node)) setOpened(null);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [categoriesOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  const link = (href: string, label: string) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        href={href}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-white/10 hover:text-cream ${
          active ? "bg-white/10 text-cream" : "text-muted"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 -z-20 h-24 bg-gradient-to-b from-ink via-ink/70 to-transparent transition-opacity duration-300 ${scrolled ? "opacity-100" : "opacity-0"}`} />
      <div
        className={`glass mx-auto flex h-15 max-w-7xl items-center justify-between rounded-full py-2 pl-3 pr-2 transition-colors duration-300 ${
          scrolled || menuOpen ? "!bg-ink/85" : ""
        }`}
      >
        <Logo name={settings.brandName} logoUrl={settings.logoUrl} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {link("/", "Accueil")}
          {link("/boutique", "Boutique")}
          <div className={`group relative ${categories.length ? "" : "hidden"}`} ref={categoriesMenu}>
            <button
              type="button"
              onClick={() => toggle("categories", !categoriesOpen)}
              className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold text-muted transition hover:bg-white/10 hover:text-cream"
              aria-haspopup="true"
              aria-expanded={categoriesOpen}
            >
              Catégories <ChevronDownIcon width={14} height={14} className="transition group-hover:rotate-180" />
            </button>
            <div className={`absolute left-1/2 top-full w-72 -translate-x-1/2 pt-3 transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 ${categoriesOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"}`}>
              <div className="glass rounded-3xl !bg-night/95 p-2">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/categorie/${c.slug}`}
                    className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10 hover:text-gold"
                  >
                    {c.name}
                    <span className="text-xs text-muted">{c.count}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {link("/livraison", "Livraison")}
          {link("/contact", "Contact")}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={openSearch}
            className="grid size-11 place-items-center rounded-full transition hover:bg-white/10"
            aria-label="Rechercher un produit"
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            onClick={openDrawer}
            data-cart-target
            className="relative grid size-11 place-items-center rounded-full bg-white/8 transition hover:bg-gold hover:text-ink"
            aria-label={`Ouvrir le panier, ${count} article(s)`}
          >
            <BagIcon />
            {count > 0 && (
              <span key={count} className="animate-fade-up absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.65rem] font-extrabold text-ink ring-2 ring-ink">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => toggle("menu", !menuOpen)}
            className="grid size-11 place-items-center rounded-full transition hover:bg-white/10 lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="animate-fade-in fixed inset-x-0 bottom-0 top-0 -z-10 overflow-y-auto bg-ink/97 px-5 pb-32 pt-24 backdrop-blur-xl lg:hidden"
          aria-label="Menu"
        >
          <ul className="space-y-1">
            {[
              ["/", "Accueil"],
              ["/boutique", "Toute la boutique"],
              ["/livraison", "Livraison"],
              ["/contact", "Contact"],
              ["/panier", "Mon panier"],
            ].map(([href, label], i) => (
              <li key={href} className="animate-fade-up" style={{ animationDelay: `${i * 45}ms` }}>
                <Link href={href} onClick={() => setOpened(null)} className="flex min-h-13 items-center justify-between border-b border-white/8 font-display text-2xl font-bold">
                  {label}
                  <ArrowRightIcon className="text-gold" />
                </Link>
              </li>
            ))}
          </ul>
          {categories.length > 0 && <p className="eyebrow mb-3 mt-8">Catégories</p>}
          <div className="grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <Link key={c.id} href={`/categorie/${c.slug}`} onClick={() => setOpened(null)} data-ripple className="glass relative flex min-h-16 flex-col justify-center overflow-hidden rounded-2xl px-4">
                <span className="font-bold">{c.name}</span>
                <span className="text-xs text-muted">{c.count} article{c.count > 1 ? "s" : ""}</span>
              </Link>
            ))}
          </div>
          <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-6 w-full">
            <WhatsAppIcon /> Nous écrire sur WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
