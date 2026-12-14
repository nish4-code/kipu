import { NextResponse } from "next/server";
import { parseFilters } from "@/lib/filters";
import { clientIp, rateLimit } from "@/lib/guard";
import { getFeed } from "@/lib/queries";

export async function GET(request: Request) {
  if (!rateLimit(`feed:${clientIp(request)}`, 60, 10_000)) {
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const raw: Record<string, string> = {};
  for (const [key, value] of searchParams.entries()) {
    raw[key] = value;
  }
  const filters = parseFilters(raw);

  try {
    const page = await getFeed(filters);
    return NextResponse.json(page, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" },
    });
  } catch {
    return NextResponse.json({ error: "No disponible" }, { status: 503 });
  }
}
