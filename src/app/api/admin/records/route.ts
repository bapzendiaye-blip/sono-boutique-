import { eq } from "drizzle-orm";

import { db } from "@/db";
import { messages, orders } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { fail, toInteger } from "@/lib/server/http";

export async function DELETE(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const params = new URL(request.url).searchParams;
  const id = toInteger(params.get("id"), 1, 2_000_000_000);
  const type = params.get("type");
  if (!id || (type !== "order" && type !== "message")) return fail("Requête invalide.");

  const table = type === "order" ? orders : messages;
  await db.delete(table).where(eq(table.id, id));
  return Response.json({ ok: true });
}
