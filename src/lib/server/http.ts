import { createHash } from "node:crypto";
import { lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { requestLimits } from "@/db/schema";

/** Limiteur PostgreSQL partagé, utilisable par toutes les instances Vercel. */
export async function allowRequest(request: Request, scope: string, limit: number, windowMs: number) {
  // Vercel remplace x-forwarded-for par l'adresse publique du visiteur.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${scope}:${createHash("sha256").update(ip).digest("hex")}`;
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  const [bucket] = await db
    .insert(requestLimits)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: requestLimits.key,
      set: {
        count: sql`case when ${requestLimits.resetAt} <= ${now} then 1 else ${requestLimits.count} + 1 end`,
        resetAt: sql`case when ${requestLimits.resetAt} <= ${now} then ${resetAt} else ${requestLimits.resetAt} end`,
      },
    })
    .returning({ count: requestLimits.count });

  // Opportunistic cleanup keeps expired IP hashes from accumulating indefinitely.
  if (Math.random() < 0.01) {
    await db.delete(requestLimits).where(lt(requestLimits.resetAt, new Date(now.getTime() - 86_400_000)));
  }
  return bucket.count <= limit;
}

export const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export function toInteger(value: unknown, min: number, max: number) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}
