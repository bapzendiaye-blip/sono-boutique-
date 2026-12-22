import Link from "next/link";

import { Logo } from "@/components/site/Logo";
import { MailIcon, PhoneIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import type { Category, ShopSettings } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

export function Footer({ settings, categories }: { settings: ShopSettings; categories: Category[] }) {
  const tel = settings.phone.replace(/[^\d+]/g, "");
  const column = "space-y-2.5 text-sm text-muted";
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/8 pb-28 pt-14 lg:pb-10">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-iris/15 blur-3xl" />
      <div className="shell relative grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo name={settings.brandName} logoUrl={settings.logoUrl} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Votre boutique en ligne : choisissez, ajoutez au panier et finalisez votre commande sur WhatsApp.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm font-bold text-aqua">
            <TruckIcon /> {settings.deliveryTitle}
          </p>
        </div>
        <div>
          <p className="eyebrow mb-4">Boutique</p>
          <ul className={column}>
            <li><Link href="/boutique" className="hover:text-gold">Tous les produits</Link></li>
            {categories.map((c) => (
              <li key={c.id}><Link href={`/categorie/${c.slug}`} className="hover:text-gold">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Aide</p>
          <ul className={column}>
            <li><Link href="/livraison" className="hover:text-gold">Livraison</Link></li>
            <li><Link href="/contact" className="hover:text-gold">Contact</Link></li>
            <li><Link href="/panier" className="hover:text-gold">Mon panier</Link></li>
            <li><Link href="/sources" className="hover:text-gold">Sources & crédits</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-4">Contact</p>
          <ul className={column}>
            <li>
              <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-wa">
                <WhatsAppIcon /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`tel:${tel}`} className="flex items-center gap-2 hover:text-gold">
                <PhoneIcon /> {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 break-all hover:text-gold">
                <MailIcon /> {settings.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="shell relative mt-12 flex flex-col gap-2 border-t border-white/8 pt-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {settings.brandName}. Tous droits réservés.</p>
        <Link href="/admin" className="hover:text-gold">Espace vendeur</Link>
      </div>
    </footer>
  );
}
