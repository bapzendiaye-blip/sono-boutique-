import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Accès admin protégé par la variable d'environnement ADMIN_PASSWORD.
 * La session est un jeton signé envoyé dans l'en-tête Authorization :
 * aucun cookie, donc pas de risque CSRF.
 */

export function adminConfigured() {
  return (process.env.ADMIN_PASSWORD?.length ?? 0) >= 8;
}

const digest = (value: string) => createHash("sha256").update(value).digest();

const sign = (payload: string) =>
  createHmac("sha256", digest(`bdss-session:${process.env.ADMIN_PASSWORD}`))
    .update(payload)
    .digest("base64url");

export function checkPassword(input: string) {
  if (!adminConfigured()) return false;
  return timingSafeEqual(digest(input), digest(process.env.ADMIN_PASSWORD as string));
}

export function createSession(hours = 12) {
  const expires = String(Date.now() + hours * 3_600_000);
  return `${expires}.${sign(expires)}`;
}

function isValidSession(token: string | null) {
  if (!token || !adminConfigured()) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(sign(expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function denyUnlessAdmin(request: Request): Response | null {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (isValidSession(token)) return null;
  return Response.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });
}
