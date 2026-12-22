import { desc } from "drizzle-orm";

import { db } from "@/db";
import { messages, orders } from "@/db/schema";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;

  const [products, categories, settings, orderRows, messageRows] = await Promise.all([
    getProducts(),
    getCategories(),
    getSettings(),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100),
    db.select().from(messages).orderBy(desc(messages.createdAt)).limit(100),
  ]);

  return Response.json({ products, categories, settings, orders: orderRows, messages: messageRows });
}
