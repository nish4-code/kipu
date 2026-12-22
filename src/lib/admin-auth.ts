import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE_NAME = "kipu_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "comarraymeh@gmail.com").trim().toLowerCase();
}

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "3m5c1998";
}

function getSigningSecret(): string {
  return `${process.env.INTERNAL_API_TOKEN ?? "kipu-secret"}:${getAdminPassword()}`;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const emailOk = safeEqual(normalizedEmail, getAdminEmail());
  const passOk = safeEqual(password, getAdminPassword());
  return emailOk && passOk;
}

export function createAdminSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${getAdminEmail()}|${exp}`;
  const sig = createHmac("sha256", getSigningSecret()).update(payload).digest("base64url");
  return Buffer.from(`${payload}|${sig}`, "utf8").toString("base64url");
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 3) return false;
    const [email, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
    if (!safeEqual(email, getAdminEmail())) return false;
    const expectedSig = createHmac("sha256", getSigningSecret())
      .update(`${email}|${expStr}`)
      .digest("base64url");
    return safeEqual(sig, expectedSig);
  } catch {
    return false;
  }
}

export function extractCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

export function isAdminRequest(request: Request): boolean {
  const token = extractCookieValue(request.headers.get("cookie"), ADMIN_COOKIE_NAME);
  return verifyAdminSessionToken(token);
}

export function sessionCookieMaxAge(): number {
  return SESSION_TTL_SECONDS;
}
