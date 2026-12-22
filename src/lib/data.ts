import { asc, desc, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { categories, products, settings } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { DEFAULT_SETTINGS, mainImage, type Category, type Product, type ShopSettings } from "@/lib/shop";

export const getSettings = cache(async (): Promise<ShopSettings> => {
  await ensureSeeded();
  const rows = await db.select().from(settings);
  const result: ShopSettings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in result) result[row.key as keyof ShopSettings] = row.value;
  }
  // Ancienne valeur d'exemple : le lecteur éditorial prend le relais, sans supprimer la vidéo du vendeur.
  if (result.videoUrl === "/demo/video-illustration.mp4") {
    result.videoUrl = "";
    result.videoPoster = "";
    result.videoTitle = "";
  }
  return result;
});

export const getProducts = cache(async (): Promise<Product[]> => {
  await ensureSeeded();
  const rows = await db
    .select({
      product: products,
      category: { id: categories.id, slug: categories.slug, name: categories.name },
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt), desc(products.id));

  return rows.map(({ product, category }) => {
    const { categoryId: _categoryId, createdAt, ...rest } = product;
    // Ancienne vidéo d'exemple absente des assets : ne pas laisser de lecteur cassé.
    const media = rest.isDemo
      ? rest.media.filter((item) => item.url !== "/demo/video-illustration.mp4")
      : rest.media;
    return { ...rest, media, createdAt: createdAt.toISOString(), category };
  });
});

export async function getProductBySlug(slug: string) {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export const getCategories = cache(async (): Promise<Category[]> => {
  await ensureSeeded();
  const [rows, all] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
    getProducts(),
  ]);
  return rows.map((c) => {
    const items = all.filter((p) => p.category?.id === c.id);
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      sortOrder: c.sortOrder,
      count: items.length,
      cover: items.length ? mainImage(items[0]) : null,
    };
  });
});

/** Produits proches : même catégorie d'abord, puis les plus populaires. */
export function relatedProducts(all: Product[], current: Product, limit = 4) {
  const others = all.filter((p) => p.id !== current.id);
  const score = (p: Product) =>
    (p.category?.id === current.category?.id ? 4 : 0) + (p.popular ? 2 : 0) + (p.featured ? 1 : 0);
  return [...others].sort((a, b) => score(b) - score(a)).slice(0, limit);
}
