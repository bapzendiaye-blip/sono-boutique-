import { eq, like, sql } from "drizzle-orm";

import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { cleanText, toInteger } from "@/lib/server/http";
import { slugify, type MediaItem } from "@/lib/shop";

/** Seuls les fichiers importés (ou d'exemple) sont acceptés comme médias. */
export const LOCAL_MEDIA = /^\/api\/media\/[0-9a-f-]{36}$/i;

function parseMedia(value: unknown): MediaItem[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).flatMap((raw) => {
    const url = cleanText(raw?.url, 200);
    if (!LOCAL_MEDIA.test(url)) return [];
    const poster = cleanText(raw?.poster, 200);
    const type = raw?.type === "video" ? "video" : "image";
    return [{ type, url, ...(poster && LOCAL_MEDIA.test(poster) ? { poster } : {}) } as MediaItem];
  });
}

export function parseProduct(body: Record<string, unknown>) {
  const name = cleanText(body.name, 120);
  if (name.length < 2) return { error: "Indiquez le nom du produit." } as const;

  const price = toInteger(body.price, 1, 100_000_000);
  if (price === null) return { error: "Indiquez un prix en FCFA (nombre entier)." } as const;

  let promoPrice: number | null = null;
  if (body.promoPrice !== null && body.promoPrice !== undefined && body.promoPrice !== "") {
    promoPrice = toInteger(body.promoPrice, 1, price - 1);
    if (promoPrice === null) {
      return { error: "Le prix promo doit être inférieur au prix régulier." } as const;
    }
  }

  const media = parseMedia(body.media);
  const rawCategoryId = body.categoryId;
  const categoryId =
    rawCategoryId === null || rawCategoryId === undefined || rawCategoryId === ""
      ? null
      : toInteger(rawCategoryId, 1, 2_000_000_000);
  if (rawCategoryId !== null && rawCategoryId !== undefined && rawCategoryId !== "" && categoryId === null) {
    return { error: "Catégorie invalide." } as const;
  }
  const variants = Array.isArray(body.variants)
    ? [...new Set(body.variants.map((v) => cleanText(v, 40)).filter(Boolean))].slice(0, 30)
    : [];

  return {
    value: {
      name,
      price,
      promoPrice,
      categoryId,
      summary: cleanText(body.summary, 220),
      description: cleanText(body.description, 5000),
      available: body.available !== false,
      popular: body.popular === true,
      featured: body.featured === true,
      variantLabel: variants.length ? cleanText(body.variantLabel, 40) || "Option" : "",
      variants,
      media,
      isDemo: media.some((m) => m.url.startsWith("/demo/")),
    },
  } as const;
}

export async function categoryExists(id: number | null) {
  if (id === null) return true;
  const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, id)).limit(1);
  return Boolean(category);
}

export async function uniqueProductSlug(name: string, ignoreId?: number) {
  const base = slugify(name);
  const rows = await db
    .select({ id: products.id, slug: products.slug })
    .from(products)
    .where(like(products.slug, `${base}%`));
  const taken = new Set(rows.filter((r) => r.id !== ignoreId).map((r) => r.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

/** Supprime les fichiers importés qui ne sont plus utilisés nulle part. */
export async function removeOrphanUploads() {
  await db.execute(sql`
    delete from uploads u
    where u.created_at < now() - interval '1 day'
      and not exists (select 1 from products p where position(u.id::text in p.media::text) > 0)
      and not exists (select 1 from settings s where position(u.id::text in s.value) > 0)
  `);
}
