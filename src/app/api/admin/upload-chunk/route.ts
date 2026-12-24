import { asc, eq, lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { uploadChunks, uploads } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { fail, toInteger } from "@/lib/server/http";
import { UPLOAD_CHUNK_SIZE, UPLOAD_TYPES } from "@/lib/server/media";

const MAX_CHUNKS = Math.ceil((40 * 1024 * 1024) / UPLOAD_CHUNK_SIZE);

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const uploadId = typeof form?.get("uploadId") === "string" ? form.get("uploadId") as string : "";
  const index = toInteger(form?.get("index"), 0, MAX_CHUNKS - 1);
  const total = toInteger(form?.get("total"), 1, MAX_CHUNKS);
  const mime = typeof form?.get("mime") === "string" ? form.get("mime") as string : "";
  const file = form?.get("chunk");
  const rule = UPLOAD_TYPES[mime];

  if (!/^[0-9a-f-]{36}$/i.test(uploadId) || index === null || total === null || index >= total) {
    return fail("Informations de transfert invalides.");
  }
  if (!rule || !(file instanceof File)) return fail("Format de fichier invalide.");
  if (file.size < 1 || file.size > UPLOAD_CHUNK_SIZE) return fail("Morceau de fichier invalide.", 413);

  const data = Buffer.from(await file.arrayBuffer());
  if (index === 0 && !rule.check(data)) return fail("Le contenu du fichier ne correspond pas à son format.");

  const result = await db.transaction(async (tx) => {
    // Serializes duplicate/retried chunks for this transfer before assembling it.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${uploadId}))`);
    await tx.delete(uploadChunks).where(lt(uploadChunks.createdAt, new Date(Date.now() - 86_400_000)));

    const [existing] = await tx
      .select({ total: uploadChunks.total, mime: uploadChunks.mime })
      .from(uploadChunks)
      .where(eq(uploadChunks.uploadId, uploadId))
      .limit(1);
    if (existing && (existing.total !== total || existing.mime !== mime)) {
      return { error: "Les paramètres du transfert ont changé." };
    }

    await tx
      .insert(uploadChunks)
      .values({ uploadId, index, total, mime, data })
      .onConflictDoUpdate({
        target: [uploadChunks.uploadId, uploadChunks.index],
        set: { total, mime, data, createdAt: new Date() },
      });

    const chunks = await tx
      .select()
      .from(uploadChunks)
      .where(eq(uploadChunks.uploadId, uploadId))
      .orderBy(asc(uploadChunks.index));
    if (chunks.length < total) return { done: false as const };
    if (chunks.length !== total || chunks.some((chunk, position) => chunk.index !== position)) {
      await tx.delete(uploadChunks).where(eq(uploadChunks.uploadId, uploadId));
      return { error: "Le transfert est incomplet." };
    }

    const combined = Buffer.concat(chunks.map((chunk) => chunk.data));
    if (combined.length > rule.max || !rule.check(combined)) {
      await tx.delete(uploadChunks).where(eq(uploadChunks.uploadId, uploadId));
      return { error: `Fichier invalide ou supérieur à ${rule.max / (1024 * 1024)} Mo.` };
    }

    const [saved] = await tx
      .insert(uploads)
      .values({ mime, size: combined.length, data: combined })
      .returning({ id: uploads.id });
    await tx.delete(uploadChunks).where(eq(uploadChunks.uploadId, uploadId));
    return { done: true as const, url: `/api/media/${saved.id}` };
  });

  if ("error" in result && result.error) return fail(result.error);
  return Response.json(result, { status: result.done ? 201 : 202 });
}
