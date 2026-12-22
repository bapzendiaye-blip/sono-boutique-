import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { getCategories, getProducts } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

async function findCategory(params: Props["params"]) {
  const { slug } = await params;
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await findCategory(params);
  return { title: category?.name ?? "Catégorie", description: category?.tagline };
}

export default async function CategoryPage({ params }: Props) {
  const category = await findCategory(params);
  if (!category) notFound();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="pt-24 md:pt-28">
      <header className="shell mb-7">
        <div className="relative flex min-h-48 items-center overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#211b40] via-night to-[#2b1f10] p-6 md:min-h-60 md:p-10">
          <div aria-hidden className="animate-float pointer-events-none absolute -left-10 -top-16 size-60 rounded-full bg-iris/25 blur-3xl" />
          <div className="relative z-10 max-w-[62%]">
            <nav className="text-xs font-bold text-muted" aria-label="Fil d'Ariane">
              <Link href="/boutique" className="hover:text-gold">Boutique</Link> / {category.name}
            </nav>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight md:text-6xl">{category.name}</h1>
            {category.tagline && <p className="mt-2 text-sm text-muted md:text-base">{category.tagline}</p>}
          </div>
          {category.cover && (
            <div className="absolute right-3 top-1/2 aspect-[4/5] h-[86%] -translate-y-1/2 rotate-3 overflow-hidden rounded-3xl bg-tile shadow-[0_0_60px_-10px_rgba(242,197,114,0.45)] transition duration-500 hover:rotate-0 hover:scale-105 md:right-10">
              <Image src={category.cover} alt="" fill priority sizes="220px" className="object-contain" />
            </div>
          )}
        </div>
      </header>
      <Suspense>
        <CatalogExplorer key={category.slug} products={products} categories={categories} lockedCategory={category.slug} />
      </Suspense>
    </div>
  );
}
