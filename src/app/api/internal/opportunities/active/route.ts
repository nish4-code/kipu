import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { isAuthorized } from "@/lib/internal-auth";

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const after = /^\d+$/.test(searchParams.get("after") ?? "") ? searchParams.get("after") : "0";
  const limit = Math.min(Number(searchParams.get("limit") ?? 200) || 200, 500);

  const result = await pool.query(
    `SELECT id, slug, official_source_url, deadline_at, status
     FROM opportunities
     WHERE status = 'active' AND id > $1::bigint
     ORDER BY id ASC
     LIMIT $2`,
    [after, limit]
  );
  return NextResponse.json({ items: result.rows });
}
