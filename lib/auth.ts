// Minimal HS256 JWT (node:crypto, no dependency). Env: JWT_SECRET, ADMIN_USER, ADMIN_PASSWORD.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const COOKIE = "sadewa_admin";
export const TTL = 8 * 3600; // seconds
const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const sign = (data: string, secret: string) => createHmac("sha256", secret).update(data).digest();

export function same(a: string, b: string) {
  const x = createHmac("sha256", "cmp").update(a).digest();
  const y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
}

export function signJwt(sub: string, secret: string) {
  const head = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const exp = Math.floor(Date.now() / 1000) + TTL;
  const body = b64(JSON.stringify({ sub, exp }));
  return `${head}.${body}.${b64(sign(`${head}.${body}`, secret))}`;
}

export function isAdmin(req: NextRequest) {
  const secret = process.env.JWT_SECRET;
  const token = req.cookies.get(COOKIE)?.value;
  if (!secret || secret.length < 32 || !token) return false;
  const [h, p, s] = token.split(".");
  if (!h || !p || !s) return false;
  const want = sign(`${h}.${p}`, secret);
  const got = Buffer.from(s, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(p, "base64url").toString());
    return typeof exp === "number" && exp > Date.now() / 1000;
  } catch {
    return false;
  }
}
