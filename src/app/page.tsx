import Image from "next/image";
import Link from "next/link";

import { EditorialTeaser } from "@/components/editorial/EditorialTeaser";
import { Lookbook } from "@/components/editorial/Lookbook";
import { VideoLibrary } from "@/components/editorial/VideoLibrary";
import { ProductSection, SectionHeading } from "@/components/product/ProductSection";
import { Showroom } from "@/components/three/Showroom";
import { Reveal } from "@/components/ui/Effects";
import { ArrowRightIcon, BagIcon, ChatIcon, SearchIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { toSummary } from "@/lib/shop";
import { whatsappUrl } from "@/lib/whatsapp";

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const popular = products.filter((p) => p.popular).slice(0, 4);
  const newest = products.slice(0, 4);
  const featured = products.filter((p) => p.featured);
  const showroom = [...new Set([...featured, ...popular, ...products])].slice(0, 8).map(toSummary);
  const recommended = (featured.length ? featured : products).slice(0, 8);
  const whatsapp = whatsappUrl(settings.whatsapp, `Bonjour ${settings.brandName}, j'ai une question.`);

  const steps = [
    { icon: SearchIcon, title: "Choisissez", text: "Parcourez la boutique et ouvrez la fiche de chaque article." },
    { icon: BagIcon, title: "Ajoutez au panier", text: "Réglez les quantités et vérifiez votre total." },
    { icon: ChatIcon, title: "Envoyez sur WhatsApp", text: "Votre commande est rédigée automatiquement." },
    { icon: TruckIcon, title: "Recevez sous 48 h", text: "La livraison est gratuite." },
  ];
  // Textes tirés de vos réglages et de vos rayons, pour rester justes quand le catalogue change.
  const ticker = [...settings.announcement.split("·").map((part) => part.trim()).filter(Boolean), settings.brandName];
  const aisles = categories.filter((c) => c.count > 0);
  const aisleNames = aisles.slice(0, 4).map((c) => c.name.toLowerCase()).join(", ");

  return (
    <>
      {/* Hero et vitrine 3D */}
      <section className="relative overflow-hidden lg:h-[100svh] lg:max-h-[56rem] lg:min-h-[40rem]">
        <div className="relative z-10 lg:pointer-events-none lg:absolute lg:inset-0">
          <div className="shell flex h-full flex-col justify-center pt-23 sm:pt-26 lg:pt-16">
            <div className="animate-fade-up max-w-xl lg:pointer-events-auto lg:max-w-[29rem] xl:max-w-[33rem]">
              <p className="eyebrow flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-aqua shadow-[0_0_10px_2px_rgba(94,230,208,0.8)]" />
                La boutique {settings.brandName}
              </p>
              <h1 className="mt-3 text-[clamp(2.35rem,7.4vw,5.25rem)] sm:mt-4 lg:text-[clamp(3rem,5.6vw,5.25rem)] font-extrabold leading-[0.95]">
                Le style qui{" "}
                <span className="bg-gradient-to-r from-[#ffe7b8] via-gold to-[#c79bff] bg-clip-text text-transparent">
                  vient à vous.
                </span>
              </h1>
              <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted sm:mt-4 sm:text-base md:text-lg">
                {aisleNames && <span className="hidden sm:inline">{aisleNames.charAt(0).toUpperCase() + aisleNames.slice(1)} : </span>}
                Choisissez en quelques gestes, commandez sur WhatsApp et soyez livré gratuitement sous 48 h.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 max-sm:[&>.btn]:px-4 sm:mt-6 sm:gap-3">
                <Link href="/boutique" className="btn btn-gold">
                  Explorer la boutique <ArrowRightIcon width={17} height={17} />
                </Link>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-glass">
                  <WhatsAppIcon className="text-wa" /> Nous écrire
                </a>
              </div>
              <p className="mt-6 hidden items-center gap-2 text-sm font-bold text-aqua sm:flex">
                <TruckIcon /> {settings.deliveryTitle}
              </p>
              <div className="hidden lg:block"><EditorialTeaser /></div>
            </div>
          </div>
        </div>
        <div className="relative -mt-3 h-[24rem] sm:mt-0 sm:h-[34rem] lg:absolute lg:inset-0 lg:h-full">
          <Showroom products={showroom} brand={settings.brandName} />
        </div>
      </section>

      {/* Bandeau défilant */}
      <div className="overflow-hidden border-y border-white/8 bg-white/[0.025] py-4" aria-label={settings.announcement}>
        <div className="animate-marquee flex w-max" aria-hidden>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {[...ticker, ...ticker].map((word, i) => (
                <span key={i} className="flex items-center gap-7 pr-7 font-display text-lg font-bold uppercase tracking-wide text-cream/80">
                  {word}
                  <span className="text-gold">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Lookbook />

      {/* Catégories */}
      {aisles.length > 0 && <section className="shell mt-16 md:mt-24">
        <SectionHeading eyebrow="Rayons" title="Par catégorie" href="/boutique" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {aisles.map((category, i) => (
            <Reveal key={category.id} delay={(i % 6) * 60}>
              <Link href={`/categorie/${category.slug}`} data-ripple className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-tile ring-1 ring-white/10 transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_-18px_rgba(139,124,255,0.55)] hover:ring-iris/60">
                {category.cover ? (
                  <Image src={category.cover} alt="" fill sizes="(max-width: 640px) 50vw, 220px" className="object-contain pb-14 pt-1 transition duration-700 group-hover:scale-110 group-hover:brightness-105" />
                ) : (
                  <span className="absolute inset-0 bg-gradient-to-br from-[#efe9ff] to-[#f6e6c4]" />
                )}
                <span className="absolute inset-x-2 bottom-2 rounded-2xl bg-ink/85 px-3 py-2.5 backdrop-blur">
                  <span className="block truncate text-sm font-bold">{category.name}</span>
                  <span className="block text-[0.7rem] text-muted">
                    {category.count} article{category.count > 1 ? "s" : ""}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>}

      <ProductSection eyebrow="Les plus demandés" title="Produits populaires" href="/boutique?tri=popular" products={popular} />

      <VideoLibrary settings={settings} />

      <ProductSection eyebrow="Vient d'arriver" title="Nouveautés" href="/boutique" products={newest} />

      {/* Étapes */}
      <section className="shell mt-20 md:mt-28">
        <SectionHeading eyebrow="Simple et rapide" title="Commander en 4 gestes" />
        <ol className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 80} className="h-full">
                <div className="glass group relative h-full overflow-hidden rounded-3xl p-4 transition duration-300 hover:-translate-y-1.5 hover:border-gold/40 hover:brightness-125 md:p-6">
                  <span aria-hidden className="absolute -right-2 -top-5 font-display text-8xl font-extrabold text-white/[0.04]">{i + 1}</span>
                  <span className="grid size-11 place-items-center rounded-2xl bg-gold/15 text-gold transition group-hover:scale-110 group-hover:rotate-6">
                    <Icon />
                  </span>
                  <h3 className="mt-4 text-lg font-bold leading-tight">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <ProductSection eyebrow="Notre sélection" title="Recommandés pour vous" href="/boutique" products={recommended} layout="rail" />

      {/* Appel à l'action */}
      <section className="shell mt-20 md:mt-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-[#1d1838] via-night to-[#2a1e10] px-6 py-14 text-center md:py-20">
            <div aria-hidden className="animate-float pointer-events-none absolute -left-16 -top-16 size-64 rounded-full bg-iris/30 blur-3xl" />
            <div aria-hidden className="animate-float pointer-events-none absolute -bottom-20 -right-10 size-72 rounded-full bg-gold/25 blur-3xl [animation-delay:-4s]" />
            <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">Un article vous plaît ? Parlons-en.</h2>
            <p className="relative mx-auto mt-3 max-w-md text-muted">Une question sur une taille, une couleur ou la livraison : écrivez-nous directement.</p>
            <div className="relative mt-7 flex flex-wrap justify-center gap-3">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
                <WhatsAppIcon /> WhatsApp
              </a>
              <Link href="/contact" className="btn btn-glass">Nous contacter</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
