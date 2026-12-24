import { db } from "@/db";
import { messages } from "@/db/schema";
import { allowRequest, cleanText, fail, readJson } from "@/lib/server/http";

export async function POST(request: Request) {
  if (!(await allowRequest(request, "contact", 5, 10 * 60_000))) {
    return fail("Trop de messages envoyés. Réessayez dans quelques minutes.", 429);
  }
  const body = await readJson(request);
  if (!body) return fail("Requête invalide.");

  // Champ piège invisible : seuls les robots le remplissent.
  if (cleanText(body.website, 100)) return Response.json({ ok: true });

  const name = cleanText(body.name, 80);
  const phone = cleanText(body.phone, 30);
  const email = cleanText(body.email, 120);
  const message = cleanText(body.message, 2000);

  if (name.length < 2) return fail("Indiquez votre nom.");
  if (phone.replace(/\D/g, "").length < 7) return fail("Indiquez un numéro de téléphone valide.");
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail("Adresse e-mail invalide.");
  if (message.length < 5) return fail("Écrivez votre message.");

  await db.insert(messages).values({ name, phone, email, message });
  return Response.json({ ok: true });
}
