import { NextRequest } from "next/server";
import { COOKIE, TTL, same, signJwt } from "@/lib/auth";

// shortcut: in-memory limiter (8 tries / 10 min per IP), resets on restart.
const hits = new Map<string, number[]>();

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  if (recent.length > 8) return Response.json({ ok: false, reason: "rate_limited" }, { status: 429 });

  const { JWT_SECRET: secret, ADMIN_USER: user, ADMIN_PASSWORD: pass } = process.env;
  if (!secret || secret.length < 32 || !user || !pass) return Response.json({ ok: false, reason: "not_configured" }, { status: 503 });

  let b: { username?: unknown; password?: unknown };
  try {
    b = await req.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  // Both comparisons always run so timing does not reveal which field was wrong.
  const okUser = same(String(b.username ?? ""), user);
  const okPass = same(String(b.password ?? ""), pass);
  if (!okUser || !okPass) return Response.json({ ok: false, reason: "invalid" }, { status: 401 });

  const res = Response.json({ ok: true });
  res.headers.append("Set-Cookie", `${COOKIE}=${signJwt(user, secret)}; Max-Age=${TTL}; Path=/; HttpOnly; SameSite=Strict${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
  return res;
}
