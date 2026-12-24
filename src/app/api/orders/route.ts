import { inArray } from "drizzle-orm";

import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { allowRequest, cleanText, fail, readJson, toInteger } from "@/lib/server/http";
import { unitPrice, type OrderLine } from "@/lib/shop";

/** Garde une trace de la commande envoyée sur WhatsApp (prix recalculés ici). */
export async function POST(request: Request) {
  if (!(await allowRequest(request, "order", 20, 10 * 60_000))) return fail("Trop de requêtes.", 429);
  const body = await readJson(request);
  if (!body) return fail("Requête invalide.");

  const reference = cleanText(body.reference, 20);
  const name = cleanText(body.name, 80);
  const phone = cleanText(body.phone, 30);
  const address = cleanText(body.address, 200);
  const note = cleanText(body.note, 500);
  const raw = Array.isArray(body.items) ? body.items.slice(0, 50) : [];

  if (
    !/^BD-[A-Z0-9]{4,12}$/.test(reference) ||
    name.length < 2 ||
    phone.replace(/\D/g, "").length < 7 ||
    address.length < 3
  ) {
    return fail("Informations de commande incomplètes.");
  }

  const requested = raw.flatMap((item) => {
    const productId = toInteger(item?.productId, 1, 2_000_000_000);
    const qty = toInteger(item?.qty, 1, 99);
    return productId && qty ? [{ productId, qty, variant: cleanText(item?.variant, 40) }] : [];
  });
  if (!requested.length || requested.length !== raw.length) return fail("Le panier est vide ou invalide.");

  const rows = await db
    .select()
    .from(products)
    .where(inArray(products.id, requested.map((r) => r.productId)));
  const byId = new Map(rows.map((p) => [p.id, p]));

  const lines: OrderLine[] = [];
  for (const r of requested) {
    const product = byId.get(r.productId);
    if (!product || !product.available) return fail("Un produit n'est plus disponible.", 409);
    if (product.variants.length ? !product.variants.includes(r.variant) : Boolean(r.variant)) {
      return fail(`Choix invalide pour « ${product.name} ».`);
    }
    lines.push({
      productId: product.id,
      name: product.name,
      variant: r.variant,
      price: unitPrice(product),
      qty: r.qty,
    });
  }

  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  await db
    .insert(orders)
    .values({ reference, name, phone, address, note, items: lines, total })
    .onConflictDoNothing();

  return Response.json({ ok: true, total });
}
