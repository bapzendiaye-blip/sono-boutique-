import { and, eq, inArray, like, notInArray } from "drizzle-orm";

import { db } from "@/db";
import { categories, products, settings } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";

/** Supprime d'un coup tous les articles et médias d'exemple. */
export async function DELETE(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;

  await db.delete(products).where(eq(products.isDemo, true));

  const used = (await db.select({ id: products.categoryId }).from(products))
    .map((r) => r.id)
    .filter((id): id is number => id !== null);
  await db
    .delete(categories)
    .where(and(eq(categories.isDemo, true), used.length ? notInArray(categories.id, used) : undefined));

  await db
    .update(settings)
    .set({ value: "" })
    .where(and(inArray(settings.key, ["videoUrl", "videoPoster", "videoTitle"]), like(settings.value, "/demo/%")));
  await db
    .update(settings)
    .set({ value: "" })
    .where(and(eq(settings.key, "videoTitle"), eq(settings.value, "Vidéo d'illustration")));

  return Response.json({ ok: true });
}
