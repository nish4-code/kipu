import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { pool } from "@/lib/db";
import { isAuthorized } from "@/lib/internal-auth";

const patchSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(5).max(240).optional(),
  location: z.string().min(2).max(160).optional(),
  benefit_summary: z.string().min(2).max(200).optional(),
  modality: z.string().min(2).max(120).optional(),
  deadline_at: z.string().datetime().nullable().optional(),
  status: z.enum(["draft", "active", "expired", "archived"]).optional(),
  official_source_url: z.string().url().optional(),
});

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 80);
  const status = (searchParams.get("status") ?? "").trim();
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 30) || 30, 1), 100);

  const values: unknown[] = [];
  const conditions: string[] = [];

  if (status && ["draft", "active", "expired", "archived"].includes(status)) {
    values.push(status);
    conditions.push(`o.status = $${values.length}`);
  }

  if (q.length > 0) {
    values.push(`%${q}%`);
    conditions.push(
      `(o.title ILIKE $${values.length} OR e.name ILIKE $${values.length} OR o.slug ILIKE $${values.length})`
    );
  }

  values.push(limit);
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT
       o.id, o.slug, o.title, o.location, o.benefit_summary, o.modality,
       o.status, o.closed_manually, o.official_source_url,
       to_char(o.deadline_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS deadline_at,
       c.slug AS category_slug, c.name AS category_name, e.short_name AS entity_short_name, e.name AS entity_name
     FROM opportunities o
     INNER JOIN categories c ON c.id = o.category_id
     INNER JOIN entities e ON e.id = o.entity_id
     ${whereClause}
     ORDER BY o.id DESC
     LIMIT $${values.length}`,
    values
  );

  return NextResponse.json({ items: result.rows });
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const sets: string[] = ["updated_at = NOW()"];
  const values: unknown[] = [];

  if (data.title !== undefined) {
    values.push(data.title);
    sets.push(`title = $${values.length}`);
  }
  if (data.location !== undefined) {
    values.push(data.location);
    sets.push(`location = $${values.length}`);
  }
  if (data.benefit_summary !== undefined) {
    values.push(data.benefit_summary);
    sets.push(`benefit_summary = $${values.length}`);
  }
  if (data.modality !== undefined) {
    values.push(data.modality);
    sets.push(`modality = $${values.length}`);
  }
  if (data.official_source_url !== undefined) {
    values.push(data.official_source_url);
    sets.push(`official_source_url = $${values.length}`);
  }
  if (data.deadline_at !== undefined) {
    values.push(data.deadline_at);
    sets.push(`deadline_at = $${values.length}::timestamptz`);
  }
  if (data.status !== undefined) {
    values.push(data.status);
    sets.push(`status = $${values.length}`);
    sets.push("status_changed_at = NOW()");
    if (data.status === "expired") {
      sets.push("closed_manually = TRUE");
      sets.push("noindex_after = COALESCE(noindex_after, NOW() + INTERVAL '30 days')");
    } else if (data.status === "active") {
      sets.push("closed_manually = FALSE");
      sets.push("is_noindex = FALSE");
      sets.push("noindex_after = NULL");
    }
  }

  values.push(data.id);
  const result = await pool.query(
    `UPDATE opportunities SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING id, slug, status`,
    values
  );

  if (result.rowCount === 0) {
    return NextResponse.json({ error: "Ficha no encontrada" }, { status: 404 });
  }

  revalidateTag("opportunities", { expire: 0 });
  return NextResponse.json({ ok: true, item: result.rows[0] });
}
