import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isAuthorized } from "@/lib/internal-auth";

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await pool.query<{ newly_expired: number; newly_noindexed: number }>(
    "SELECT * FROM refresh_expired_opportunities()"
  );
  revalidateTag("opportunities", "max");
  revalidateTag("job-facets", "max");
  revalidateTag("categories", "max");
  return NextResponse.json({ ok: true, ...result.rows[0] });
}
