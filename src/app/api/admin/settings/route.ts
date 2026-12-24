import { db } from "@/db";
import { settings } from "@/db/schema";
import { denyUnlessAdmin } from "@/lib/server/admin-auth";
import { LOCAL_MEDIA, removeOrphanUploads } from "@/lib/server/catalog";
import { cleanText, fail, readJson } from "@/lib/server/http";
import { DEFAULT_SETTINGS } from "@/lib/shop";

const MEDIA_KEYS = ["logoUrl", "videoUrl", "videoPoster"];

export async function PUT(request: Request) {
  const denied = denyUnlessAdmin(request);
  if (denied) return denied;
  const body = await readJson(request);
  if (!body) return fail("Requête invalide.");

  const entries: { key: string; value: string }[] = [];
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!(key in body)) continue;
    let value = cleanText(body[key], key === "deliveryDetails" ? 2000 : 200);
    if (MEDIA_KEYS.includes(key) && value && !LOCAL_MEDIA.test(value)) {
      return fail("Fichier non autorisé.");
    }
    if (key === "whatsapp") {
      value = value.replace(/\D/g, "");
      if (value.length < 8 || value.length > 15) return fail("Numéro WhatsApp invalide.");
    }
    if (key === "brandName" && !value) return fail("Le nom de la boutique est obligatoire.");
    entries.push({ key, value });
  }

  for (const entry of entries) {
    await db
      .insert(settings)
      .values(entry)
      .onConflictDoUpdate({ target: settings.key, set: { value: entry.value } });
  }
  await removeOrphanUploads();
  return Response.json({ ok: true });
}
