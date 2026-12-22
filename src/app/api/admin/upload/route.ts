import { db } from "@/db";
import { uploads } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { fail } from "@/lib/server/http";

const MB = 1024 * 1024;

const ascii = (b: Buffer, from: number, to: number) => b.subarray(from, to).toString("latin1");

/** Vérifie la signature du fichier, pas seulement le type annoncé. */
const TYPES: Record<string, { max: number; check: (b: Buffer) => boolean }> = {
  "image/jpeg": { max: 8 * MB, check: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { max: 8 * MB, check: (b) => ascii(b, 1, 4) === "PNG" },
  "image/webp": { max: 8 * MB, check: (b) => ascii(b, 8, 12) === "WEBP" },
  "video/mp4": { max: 40 * MB, check: (b) => ascii(b, 4, 8) === "ftyp" },
  "video/quicktime": { max: 40 * MB, check: (b) => ["ftyp", "moov", "wide"].includes(ascii(b, 4, 8)) },
  "video/webm": { max: 40 * MB, check: (b) => b[0] === 0x1a && b[1] === 0x45 },
};

export async function POST(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Aucun fichier reçu.");

  const rule = TYPES[file.type];
  if (!rule) return fail("Format non pris en charge (JPG, PNG, WebP, MP4, MOV ou WebM).");
  if (file.size > rule.max) return fail(`Fichier trop lourd (maximum ${rule.max / MB} Mo).`, 413);

  const data = Buffer.from(await file.arrayBuffer());
  if (!rule.check(data)) return fail("Le contenu du fichier ne correspond pas à son format.");

  const [row] = await db
    .insert(uploads)
    .values({ mime: file.type, size: data.length, data })
    .returning({ id: uploads.id });
  return Response.json({ url: `/api/media/${row.id}` }, { status: 201 });
}
