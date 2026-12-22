import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { pool } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/guard";
import { ensureAnalyticsTables } from "@/lib/site-settings";

const trackSchema = z.object({
  path: z.string().min(1).max(300),
  referrer: z.string().max(500).optional().default(""),
});

const BOT_RE = /bot|crawl|spider|slurp|mediapartners|bingpreview|headless|lighthouse/i;
const MOBILE_RE = /android|iphone|ipad|ipod|mobile|blackberry|iemobile|opera mini/i;

function parseReferrerHost(referrer: string, ownHost: string): string {
  if (!referrer) return "directo";
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === ownHost) return "directo";
    return host.slice(0, 180);
  } catch {
    return "directo";
  }
}

export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT_RE.test(ua)) {
    return NextResponse.json({ ok: true });
  }

  const ip = clientIp(request);
  if (!rateLimit(`pv:${ip}`, 40, 10_000)) {
    return NextResponse.json({ ok: true });
  }

  const parsed = trackSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const cleanPath = parsed.data.path.split("?")[0].slice(0, 300);
  if (!cleanPath.startsWith("/") || cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) {
    return NextResponse.json({ ok: true });
  }

  const ownHost = (request.headers.get("host") ?? "").split(":")[0].toLowerCase().replace(/^www\./, "");
  const referrerHost = parseReferrerHost(parsed.data.referrer, ownHost);
  const deviceType = MOBILE_RE.test(ua) ? "mobile" : "desktop";
  const dayKey = new Date().toISOString().slice(0, 10);
  const visitorHash = createHash("sha256")
    .update(`${dayKey}|${ip}|${ua}`)
    .digest("hex")
    .slice(0, 32);

  try {
    await ensureAnalyticsTables();
    await pool.query(
      `INSERT INTO page_views (path, referrer_host, device_type, visitor_hash)
       VALUES ($1, $2, $3, $4)`,
      [cleanPath, referrerHost, deviceType, visitorHash]
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
