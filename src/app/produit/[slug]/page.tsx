import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BuyBox } from "@/components/product/BuyBox";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductSection } from "@/components/product/ProductSection";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { getProductBySlug, getProducts, getSettings, relatedProducts } from "@/lib/data";
import { mainImage } from "@/lib/shop";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Produit introuvable" };
  const image = mainImage(product);
  return {
    title: product.name,
    description: product.summary,
    openGraph: { title: product.name, description: product.summary, images: image ? [image] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const [all, settings] = await Promise.all([getProducts(), getSettings()]);

  const similar = relatedProducts(all, product, 4);
  const similarIds = new Set([product.id, ...similar.map((p) => p.id)]);
  const discover = all.filter((p) => !similarIds.has(p.id)).slice(0, 8);
  const position = all.findIndex((p) => p.id === product.id);
  const previous = all.length > 1 ? all[(position - 1 + all.length) % all.length] : null;
  const next = all.length > 1 ? all[(position + 1) % all.length] : null;
  const pill = "flex min-h-11 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-4 text-sm font-bold transition hover:border-gold/50 hover:text-gold";

  return (
    <div className="pt-22 md:pt-28">
      <div className="shell">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link href="/boutique" className={pill}>
            <ChevronLeftIcon width={16} height={16} /> Boutique
          </Link>
          <div className="flex gap-2">
            {previous && (
              <Link href={`/produit/${previous.slug}`} className={`${pill} !px-3`} aria-label={`Produit précédent : ${previous.name}`}>
                <ChevronLeftIcon width={16} height={16} />
              </Link>
            )}
            {next && (
              <Link href={`/produit/${next.slug}`} className={`${pill} !px-3`} aria-label={`Produit suivant : ${next.name}`}>
                <ChevronRightIcon width={16} height={16} />
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,34rem)_1fr] lg:gap-14">
          <div className="animate-fade-up lg:sticky lg:top-24 lg:self-start">
            <ProductGallery key={product.id} media={product.media} name={product.name} />
          </div>

          <div className="animate-fade-up [animation-delay:90ms]">
            {product.category && (
              <Link href={`/categorie/${product.category.slug}`} className="eyebrow hover:underline">
                {product.category.name}
              </Link>
            )}
            <h1 className="mt-2 text-4xl font-extrabold leading-[1.02] md:text-5xl">{product.name}</h1>
            {product.summary && <p className="mb-6 mt-3 text-lg leading-relaxed text-muted">{product.summary}</p>}
            {product.isDemo && (
              <p className="mb-5 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold">
                Article de démonstration : remplacez-le par votre produit depuis l&apos;espace vendeur.
              </p>
            )}
            <BuyBox key={product.id} product={product} settings={settings} />

            {product.description && (
              <section className="mt-9">
                <h2 className="mb-3 text-2xl font-bold">Description</h2>
                <p className="whitespace-pre-line leading-relaxed text-muted">{product.description}</p>
              </section>
            )}

            <dl className="mt-8 divide-y divide-white/8 border-y border-white/8 text-sm">
              {[
                ["Catégorie", product.category?.name ?? "—"],
                ...(product.variants.length ? [[product.variantLabel, product.variants.join(", ")]] : []),
                ["Disponibilité", product.available ? "En stock" : "Épuisé"],
                ["Livraison", "Gratuite, sous 48 h"],
                ["Paiement", "Finalisé avec le vendeur sur WhatsApp"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <ProductSection eyebrow="Produits similaires" title="Vous pourriez aussi aimer" products={similar} />
      <ProductSection eyebrow="Le reste de la boutique" title="Découvrez également" href="/boutique" products={discover} layout="rail" />
    </div>
  );
}
