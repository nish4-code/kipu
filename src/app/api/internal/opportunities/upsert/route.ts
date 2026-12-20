import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/internal-auth";
import { z } from "zod";
import { pool } from "@/lib/db";

const summaryRowSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

const faqSchema = z.object({
  question: z.string().min(5),
  answer: z.string().min(5),
});

const opportunityPayloadSchema = z.object({
  source_hash: z.string().length(64),
  slug: z.string().min(4).max(220),
  category_slug: z.string().min(2).max(80),
  entity_slug: z.string().min(2).max(120),
  entity_name: z.string().min(2).max(200).optional(),
  external_code: z.string().max(120).optional().nullable(),
  title: z.string().min(3).max(240),
  meta_description: z.string().min(20).max(320),
  location: z.string().min(2).max(160),
  benefit_summary: z.string().min(2).max(200),
  modality: z.string().min(2).max(120),
  deadline_at: z.string().datetime({ offset: true }).optional().nullable(),
  published_at: z.string().datetime({ offset: true }).optional().nullable(),
  editorial_intro: z.string().min(120),
  requirements: z.array(z.string().min(3)).min(2),
  application_steps: z.array(z.string().min(3)).min(2),
  contextual_block_title: z.string().min(4).max(180),
  contextual_checklist: z.array(z.string().min(3)).min(2),
  faqs: z.array(faqSchema).default([]),
  summary_table: z.array(summaryRowSchema).min(3),
  image_url: z.string().url().optional().nullable(),
  official_source_url: z.string().url(),
  official_source_label: z.string().min(4).max(180).optional(),
  raw_source_data: z.record(z.string(), z.unknown()).optional(),
  source_key: z.string().max(40).optional().nullable(),
  sector_name: z.string().max(120).optional().nullable(),
  contract_type: z.string().max(80).optional().nullable(),
  work_schedule: z.string().max(80).optional().nullable(),
  education_level: z.string().max(120).optional().nullable(),
  experience_years: z.number().nonnegative().max(60).optional().nullable(),
  salary_min: z.number().nonnegative().max(99999999).optional().nullable(),
  salary_max: z.number().nonnegative().max(99999999).optional().nullable(),
  salary_currency: z.string().length(3).optional().nullable(),
  salary_period: z.string().max(20).optional().nullable(),
  salary_disclosed: z.boolean().optional(),
  salary_note: z.string().max(120).optional().nullable(),
  department_code: z.string().max(10).optional().nullable(),
  province_code: z.string().max(10).optional().nullable(),
  district_code: z.string().max(10).optional().nullable(),
  department_name: z.string().max(120).optional().nullable(),
  company_logo_url: z.string().url().optional().nullable(),
  open_positions: z.number().int().nonnegative().max(100000).optional().nullable(),
  application_url: z.string().url().optional().nullable(),
  is_remote: z.boolean().optional(),
  country_code: z.string().length(2).optional().nullable(),
});

const batchSchema = z.object({
  items: z.array(opportunityPayloadSchema).min(1).max(100),
});

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = batchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const client = await pool.connect();
  let insertedOrUpdated = 0;

  try {
    await client.query("BEGIN");

    for (const item of parsed.data.items) {
      const categoryResult = await client.query<{ id: number }>(
        "SELECT id FROM categories WHERE slug = $1 LIMIT 1",
        [item.category_slug]
      );
      if (!categoryResult.rows[0]) {
        throw new Error(`Unknown category_slug: ${item.category_slug}`);
      }

      let entityResult = await client.query<{ id: number }>(
        "SELECT id FROM entities WHERE slug = $1 LIMIT 1",
        [item.entity_slug]
      );
      if (!entityResult.rows[0]) {
        if (!item.entity_name) {
          throw new Error(`Unknown entity_slug: ${item.entity_slug}`);
        }
        entityResult = await client.query<{ id: number }>(
          `INSERT INTO entities (slug, name, short_name, logo_url)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (slug) DO UPDATE SET logo_url = COALESCE(EXCLUDED.logo_url, entities.logo_url)
           RETURNING id`,
          [item.entity_slug, item.entity_name, item.entity_name.slice(0, 80), item.company_logo_url ?? null]
        );
      }

      await client.query(
        `INSERT INTO opportunities (
           source_hash, slug, category_id, entity_id, external_code,
           title, meta_description, location, benefit_summary, modality,
           deadline_at, published_at, editorial_intro, requirements, application_steps,
           contextual_block_title, contextual_checklist, faqs, summary_table,
           official_source_url, official_source_label, raw_source_data, image_url, status,
           source_key, sector_name, contract_type, work_schedule, education_level,
           experience_years, salary_min, salary_max, salary_currency, salary_period,
           salary_disclosed, salary_note, department_code, province_code, district_code,
           department_name, company_logo_url, open_positions, application_url, is_remote,
           country_code
         ) VALUES (
           $1, $2, $3, $4, $5,
           $6, $7, $8, $9, $10,
           $11, COALESCE($12, NOW()), $13, $14::jsonb, $15::jsonb,
           $16, $17::jsonb, $18::jsonb, $19::jsonb,
           $20, $21, $22::jsonb, $23, 'active',
           $24, $25, $26, $27, $28,
           $29, $30, $31, $32, $33,
           $34, $35, $36, $37, $38,
           $39, $40, $41, $42, $43,
           $44
         )
         ON CONFLICT (source_hash) DO UPDATE SET
           title = EXCLUDED.title,
           meta_description = EXCLUDED.meta_description,
           location = EXCLUDED.location,
           benefit_summary = EXCLUDED.benefit_summary,
           modality = EXCLUDED.modality,
           deadline_at = EXCLUDED.deadline_at,
           published_at = COALESCE(EXCLUDED.published_at, opportunities.published_at),
           editorial_intro = EXCLUDED.editorial_intro,
           requirements = EXCLUDED.requirements,
           application_steps = EXCLUDED.application_steps,
           contextual_block_title = EXCLUDED.contextual_block_title,
           contextual_checklist = EXCLUDED.contextual_checklist,
           faqs = EXCLUDED.faqs,
           summary_table = EXCLUDED.summary_table,
           official_source_url = EXCLUDED.official_source_url,
           official_source_label = EXCLUDED.official_source_label,
           image_url = COALESCE(EXCLUDED.image_url, opportunities.image_url),
           source_key = COALESCE(EXCLUDED.source_key, opportunities.source_key),
           sector_name = COALESCE(EXCLUDED.sector_name, opportunities.sector_name),
           contract_type = COALESCE(EXCLUDED.contract_type, opportunities.contract_type),
           work_schedule = COALESCE(EXCLUDED.work_schedule, opportunities.work_schedule),
           education_level = COALESCE(EXCLUDED.education_level, opportunities.education_level),
           experience_years = COALESCE(EXCLUDED.experience_years, opportunities.experience_years),
           salary_min = COALESCE(EXCLUDED.salary_min, opportunities.salary_min),
           salary_max = COALESCE(EXCLUDED.salary_max, opportunities.salary_max),
           salary_currency = COALESCE(EXCLUDED.salary_currency, opportunities.salary_currency),
           salary_period = COALESCE(EXCLUDED.salary_period, opportunities.salary_period),
           salary_disclosed = EXCLUDED.salary_disclosed OR opportunities.salary_disclosed,
           salary_note = COALESCE(EXCLUDED.salary_note, opportunities.salary_note),
           department_code = COALESCE(EXCLUDED.department_code, opportunities.department_code),
           province_code = COALESCE(EXCLUDED.province_code, opportunities.province_code),
           district_code = COALESCE(EXCLUDED.district_code, opportunities.district_code),
           department_name = COALESCE(EXCLUDED.department_name, opportunities.department_name),
           company_logo_url = COALESCE(EXCLUDED.company_logo_url, opportunities.company_logo_url),
           open_positions = COALESCE(EXCLUDED.open_positions, opportunities.open_positions),
           application_url = COALESCE(EXCLUDED.application_url, opportunities.application_url),
           is_remote = EXCLUDED.is_remote OR opportunities.is_remote,
           country_code = COALESCE(EXCLUDED.country_code, opportunities.country_code),
           status = 'active',
           updated_at = NOW()`,
        [
          item.source_hash,
          item.slug,
          categoryResult.rows[0].id,
          entityResult.rows[0].id,
          item.external_code ?? null,
          item.title,
          item.meta_description,
          item.location,
          item.benefit_summary,
          item.modality,
          item.deadline_at ?? null,
          item.published_at ?? null,
          item.editorial_intro,
          JSON.stringify(item.requirements),
          JSON.stringify(item.application_steps),
          item.contextual_block_title,
          JSON.stringify(item.contextual_checklist),
          JSON.stringify(item.faqs),
          JSON.stringify(item.summary_table),
          item.official_source_url,
          item.official_source_label ?? "Ver bases oficiales / Postular en portal de la entidad",
          JSON.stringify(item.raw_source_data ?? {}),
          item.image_url ?? null,
          item.source_key ?? null,
          item.sector_name ?? null,
          item.contract_type ?? null,
          item.work_schedule ?? null,
          item.education_level ?? null,
          item.experience_years ?? null,
          item.salary_min ?? null,
          item.salary_max ?? null,
          item.salary_currency ?? null,
          item.salary_period ?? null,
          item.salary_disclosed ?? false,
          item.salary_note ?? null,
          item.department_code ?? null,
          item.province_code ?? null,
          item.district_code ?? null,
          item.department_name ?? null,
          item.company_logo_url ?? null,
          item.open_positions ?? null,
          item.application_url ?? null,
          item.is_remote ?? false,
          item.country_code?.toLowerCase() ?? "pe",
        ]
      );
      insertedOrUpdated += 1;
    }

    await client.query("SELECT * FROM refresh_expired_opportunities()");
    await client.query("COMMIT");
    revalidateTag("opportunities", { expire: 0 });

    return NextResponse.json({ ok: true, processed: insertedOrUpdated });
  } catch (error) {
    await client.query("ROLLBACK");
    const message = error instanceof Error ? error.message : "Database error";
    return NextResponse.json({ error: message }, { status: 400 });
  } finally {
    client.release();
  }
}
