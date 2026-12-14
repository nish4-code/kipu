import { NextResponse } from "next/server";
import { TtlCache, clientIp, rateLimit } from "@/lib/guard";
import { normalizeSearch, searchSuggestions } from "@/lib/queries";
import type { Suggestion } from "@/lib/types";

const cache = new TtlCache<Suggestion[]>(60_000, 2000);
const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = (searchParams.get("q") ?? "").slice(0, 80);
  const category = (searchParams.get("categoria") ?? "").slice(0, 80);
  const normalized = normalizeSearch(raw);

  if (normalized.length < 2) {
    return NextResponse.json({ items: [] }, { headers: CACHE_HEADERS });
  }

  const cacheKey = `${category}|${normalized}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return NextResponse.json({ items: cached }, { headers: CACHE_HEADERS });
  }

  if (!rateLimit(`suggest:${clientIp(request)}`, 30, 10_000)) {
    return NextResponse.json({ items: [] }, { status: 429, headers: { "Retry-After": "10" } });
  }

  try {
    const items = await searchSuggestions(raw, category || undefined);
    cache.set(cacheKey, items);
    return NextResponse.json({ items }, { headers: CACHE_HEADERS });
  } catch {
    return NextResponse.json({ items: [] }, { status: 503 });
  }
}
