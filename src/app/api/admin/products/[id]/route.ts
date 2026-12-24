import { eq } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { categoryExists, parseProduct, removeOrphanUploads, uniqueProductSlug } from "@/lib/server/catalog";
import { fail, readJson, toInteger } from "@/lib/server/http";

type Context = { params: Promise<{ id: string }> };

async function productId(context: Context) {
  return toInteger((await context.params).id, 1, 2_000_000_000);
}

export async function PUT(request: Request, context: Context) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const id = await productId(context);
  const body = await readJson(request);
  if (!id || !body) return fail("Requête invalide.");
  const parsed = parseProduct(body);
  if ("error" in parsed) return fail(parsed.error as string);
  if (!(await categoryExists(parsed.value.categoryId))) return fail("Catégorie introuvable.");

  const [current] = await db.select().from(products).where(eq(products.id, id));
  if (!current) return fail("Produit introuvable.", 404);

  // L'adresse reste stable (liens partagés), sauf pour un article d'exemple transformé.
  const slug =
    current.isDemo && current.name !== parsed.value.name
      ? await uniqueProductSlug(parsed.value.name, id)
      : current.slug;

  await db.update(products).set({ ...parsed.value, slug }).where(eq(products.id, id));
  await removeOrphanUploads();
  return Response.json({ id, slug });
}

export async function PATCH(request: Request, context: Context) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const id = await productId(context);
  const body = await readJson(request);
  if (!id || typeof body?.available !== "boolean") return fail("Requête invalide.");
  await db.update(products).set({ available: body.available }).where(eq(products.id, id));
  return Response.json({ ok: true });
}

export async function DELETE(request: Request, context: Context) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const id = await productId(context);
  if (!id) return fail("Requête invalide.");
  await db.delete(products).where(eq(products.id, id));
  await removeOrphanUploads();
  return Response.json({ ok: true });
}
