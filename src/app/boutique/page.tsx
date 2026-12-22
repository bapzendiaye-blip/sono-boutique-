import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { getCategories, getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Boutique" };

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="pt-26 md:pt-32">
      <header className="shell mb-7">
        <p className="eyebrow">Catalogue</p>
        <h1 className="mt-2 text-4xl font-extrabold md:text-6xl">Toute la boutique</h1>
      </header>
      <Suspense>
        <CatalogExplorer products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
