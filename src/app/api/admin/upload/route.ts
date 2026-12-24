import { db } from "@/db";
import { uploads } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { fail } from "@/lib/server/http";
import { UPLOAD_TYPES } from "@/lib/server/media";

const MB = 1024 * 1024;

export async function POST(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Aucun fichier reçu.");

  const rule = UPLOAD_TYPES[file.type];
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
