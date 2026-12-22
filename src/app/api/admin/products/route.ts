import { db } from "@/db";
import { products } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { parseProduct, uniqueProductSlug } from "@/lib/server/catalog";
import { fail, readJson } from "@/lib/server/http";

export async function POST(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;

  const body = await readJson(request);
  if (!body) return fail("Requête invalide.");
  const parsed = parseProduct(body);
  if ("error" in parsed) return fail(parsed.error as string);

  const slug = await uniqueProductSlug(parsed.value.name);
  const [created] = await db
    .insert(products)
    .values({ ...parsed.value, slug })
    .returning({ id: products.id, slug: products.slug });
  return Response.json(created, { status: 201 });
}
