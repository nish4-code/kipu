import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/internal-auth";
import { listSocialOpportunities } from "@/lib/social-queries";
import type { SocialSort } from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").slice(0, 80);
  const department = (searchParams.get("department") ?? "").slice(0, 80);
  const rawSort = searchParams.get("sort");
  const sort: SocialSort =
    rawSort === "cierre" || rawSort === "salario" ? rawSort : "recientes";
  const limit = Number(searchParams.get("limit") ?? 30) || 30;

  try {
    const data = await listSocialOpportunities({ q, department, sort, limit });
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      { error: "No se pudieron cargar las convocatorias" },
      { status: 503 }
    );
  }
}
