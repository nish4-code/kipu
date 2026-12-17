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
  revalidateTag("opportunities", { expire: 0 });
  revalidateTag("categories", { expire: 0 });
  return NextResponse.json({ ok: true, ...result.rows[0] });
}
