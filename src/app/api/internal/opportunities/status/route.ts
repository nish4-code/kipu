import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { pool } from "@/lib/db";
import { isAuthorized } from "@/lib/internal-auth";

const schema = z.object({
  slugs: z.array(z.string().min(3).max(220)).min(1).max(500),
  action: z.enum(["close", "reopen", "archive", "set_deadline"]),
  deadline_at: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 422 });
  }
  const { slugs, action, deadline_at } = parsed.data;

  let sql: string;
  let values: unknown[];

  if (action === "close") {
    sql = `UPDATE opportunities
           SET status = 'expired', closed_manually = TRUE, status_changed_at = NOW(),
               noindex_after = COALESCE(noindex_after, NOW() + INTERVAL '30 days'), updated_at = NOW()
           WHERE slug = ANY($1::text[]) AND status <> 'expired'`;
    values = [slugs];
  } else if (action === "reopen") {
    sql = `UPDATE opportunities
           SET status = 'active', closed_manually = FALSE, is_noindex = FALSE, noindex_after = NULL,
               status_changed_at = NOW(), updated_at = NOW()
           WHERE slug = ANY($1::text[])`;
    values = [slugs];
  } else if (action === "archive") {
    sql = `UPDATE opportunities
           SET status = 'archived', status_changed_at = NOW(), updated_at = NOW()
           WHERE slug = ANY($1::text[])`;
    values = [slugs];
  } else {
    if (!deadline_at) {
      return NextResponse.json({ error: "deadline_at requerido" }, { status: 422 });
    }
    sql = `UPDATE opportunities
           SET deadline_at = $2::timestamptz,
               status = CASE WHEN $2::timestamptz < NOW() THEN 'expired' ELSE 'active' END,
               is_noindex = FALSE, noindex_after = NULL, updated_at = NOW()
           WHERE slug = ANY($1::text[])`;
    values = [slugs, deadline_at];
  }

  const result = await pool.query(sql, values);
  await pool.query("SELECT * FROM refresh_expired_opportunities()");
  revalidateTag("opportunities", { expire: 0 });
  return NextResponse.json({ ok: true, updated: result.rowCount });
}
