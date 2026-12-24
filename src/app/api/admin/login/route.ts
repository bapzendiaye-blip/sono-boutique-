import { adminConfigured, checkPassword, createSession } from "@/lib/server/admin-auth";
import { allowRequest, fail, readJson } from "@/lib/server/http";

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return fail("Ajoutez la variable ADMIN_PASSWORD (8 caractères minimum) pour activer l'admin.", 503);
  }
  if (!(await allowRequest(request, "login", 8, 10 * 60_000))) {
    return fail("Trop de tentatives. Patientez 10 minutes.", 429);
  }
  const body = await readJson(request);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!checkPassword(password)) return fail("Mot de passe incorrect.", 401);
  return Response.json({ token: createSession() });
}
