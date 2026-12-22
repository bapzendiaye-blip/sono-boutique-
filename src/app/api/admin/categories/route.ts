import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { categories } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { cleanText, fail, readJson, toInteger } from "@/lib/server/http";
import { slugify } from "@/lib/shop";

export async function POST(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const body = await readJson(request);
  const name = cleanText(body?.name, 60);
  if (name.length < 2) return fail("Indiquez le nom de la catégorie.");

  const slug = slugify(name);
  const [existing] = await db.select().from(categories).where(eq(categories.slug, slug));
  if (existing) return fail("Cette catégorie existe déjà.");

  const [{ next }] = await db
    .select({ next: sql<number>`coalesce(max(${categories.sortOrder}), 0) + 1` })
    .from(categories);
  await db
    .insert(categories)
    .values({ name, slug, tagline: cleanText(body?.tagline, 120), sortOrder: Number(next) });
  return Response.json({ ok: true }, { status: 201 });
}

export async function PUT(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const body = await readJson(request);
  const id = toInteger(body?.id, 1, 2_000_000_000);
  const name = cleanText(body?.name, 60);
  if (!id || name.length < 2) return fail("Requête invalide.");
  await db
    .update(categories)
    .set({
      name,
      tagline: cleanText(body?.tagline, 120),
      sortOrder: toInteger(body?.sortOrder, 0, 10_000) ?? 0,
      isDemo: false,
    })
    .where(eq(categories.id, id));
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const id = toInteger(new URL(request.url).searchParams.get("id"), 1, 2_000_000_000);
  if (!id) return fail("Requête invalide.");
  await db.delete(categories).where(eq(categories.id, id));
  return Response.json({ ok: true });
}
