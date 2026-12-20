import { pool } from "@/lib/db";
import type {
  SocialFacets,
  SocialOpportunity,
  SocialSort,
} from "@/lib/social";

const ISO = (column: string) =>
  `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`;

const SOCIAL_COLUMNS = `
  o.id, o.slug, o.title, o.location, o.department_name, o.modality,
  o.contract_type, o.benefit_summary,
  o.salary_min::float8 AS salary_min, o.salary_max::float8 AS salary_max,
  o.salary_period, o.salary_disclosed, o.salary_note,
  ${ISO("o.deadline_at")} AS deadline_at,
  ${ISO("o.published_at")} AS published_at,
  c.slug AS category_slug, c.name AS category_name,
  COALESCE(e.short_name, e.name) AS entity_name,
  o.official_source_url, o.official_source_label,
  o.requirements, o.application_steps, o.editorial_intro,
  o.open_positions, o.education_level, o.is_remote`;

const SOCIAL_JOINS = `
  FROM opportunities o
  INNER JOIN categories c ON c.id = o.category_id
  INNER JOIN entities e ON e.id = o.entity_id`;

const ACTIVE_CONDITION = `o.status = 'active' AND o.country_code = 'pe' AND (o.deadline_at IS NULL OR o.deadline_at >= NOW())`;

function normalize(row: Record<string, unknown>): SocialOpportunity {
  const asNumber = (value: unknown) =>
    value === null || value === undefined ? null : Number(value);
  const asArray = (value: unknown): string[] =>
    Array.isArray(value) ? value.map((entry) => String(entry)) : [];
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    location: String(row.location ?? ""),
    department_name: row.department_name ? String(row.department_name) : null,
    modality: String(row.modality ?? ""),
    contract_type: row.contract_type ? String(row.contract_type) : null,
    benefit_summary: String(row.benefit_summary ?? ""),
    salary_min: asNumber(row.salary_min),
    salary_max: asNumber(row.salary_max),
    salary_period: row.salary_period ? String(row.salary_period) : null,
    salary_disclosed: Boolean(row.salary_disclosed),
    salary_note: row.salary_note ? String(row.salary_note) : null,
    deadline_at: row.deadline_at ? String(row.deadline_at) : null,
    published_at: row.published_at ? String(row.published_at) : null,
    category_slug: String(row.category_slug ?? ""),
    category_name: String(row.category_name ?? ""),
    entity_name: String(row.entity_name ?? ""),
    official_source_url: row.official_source_url ? String(row.official_source_url) : null,
    official_source_label: row.official_source_label
      ? String(row.official_source_label)
      : null,
    requirements: asArray(row.requirements),
    application_steps: asArray(row.application_steps),
    editorial_intro: String(row.editorial_intro ?? ""),
    open_positions: asNumber(row.open_positions),
    education_level: row.education_level ? String(row.education_level) : null,
    is_remote: Boolean(row.is_remote),
  };
}

export interface SocialListParams {
  q?: string;
  department?: string;
  sort?: SocialSort;
  limit?: number;
}

export async function listSocialOpportunities(
  params: SocialListParams
): Promise<{ items: SocialOpportunity[]; facets: SocialFacets }> {
  const conditions = [ACTIVE_CONDITION];
  const values: unknown[] = [];

  const q = (params.q ?? "").trim().slice(0, 80);
  if (q) {
    values.push(`%${q}%`);
    const idx = values.length;
    conditions.push(
      `(o.title ILIKE $${idx} OR e.name ILIKE $${idx} OR o.location ILIKE $${idx})`
    );
  }

  const department = (params.department ?? "").trim().slice(0, 80);
  if (department) {
    values.push(`%${department}%`);
    const idx = values.length;
    conditions.push(`(o.department_name ILIKE $${idx} OR o.location ILIKE $${idx})`);
  }

  const sort: SocialSort =
    params.sort === "cierre" || params.sort === "salario" ? params.sort : "recientes";
  const orderBy =
    sort === "salario"
      ? "COALESCE(o.salary_max, o.salary_min) DESC NULLS LAST, o.id DESC"
      : sort === "cierre"
        ? "COALESCE(o.deadline_at, '9999-12-31'::timestamptz) ASC, o.id ASC"
        : "COALESCE(o.published_at, '1970-01-01'::timestamptz) DESC, o.id DESC";

  const limit = Math.min(Math.max(Number(params.limit ?? 30) || 30, 5), 60);
  values.push(limit);

  const [itemsResult, facetsResult, totalResult] = await Promise.all([
    pool.query(
      `SELECT ${SOCIAL_COLUMNS}
       ${SOCIAL_JOINS}
       WHERE ${conditions.join(" AND ")}
       ORDER BY ${orderBy}
       LIMIT $${values.length}`,
      values
    ),
    pool.query<{ value: string; count: number }>(
      `SELECT o.department_name AS value, COUNT(*)::int AS count
       FROM opportunities o
       WHERE ${ACTIVE_CONDITION}
         AND o.department_name IS NOT NULL
         AND o.department_name <> ''
       GROUP BY 1
       ORDER BY count DESC, value ASC
       LIMIT 100`
    ),
    pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       ${SOCIAL_JOINS}
       WHERE ${ACTIVE_CONDITION}`
    ),
  ]);

  return {
    items: itemsResult.rows.map((row) => normalize(row as Record<string, unknown>)),
    facets: {
      departments: facetsResult.rows,
      total: totalResult.rows[0]?.total ?? 0,
    },
  };
}

export async function getSocialOpportunitiesByIds(
  ids: number[]
): Promise<SocialOpportunity[]> {
  const cleanIds: number[] = [];
  for (const id of ids) {
    if (Number.isInteger(id) && id > 0 && !cleanIds.includes(id)) cleanIds.push(id);
  }
  const limited = cleanIds.slice(0, 5);
  if (limited.length === 0) return [];

  const placeholders = limited.map((_, index) => `$${index + 1}`).join(", ");
  const result = await pool.query(
    `SELECT ${SOCIAL_COLUMNS}
     ${SOCIAL_JOINS}
     WHERE o.id IN (${placeholders})
       AND ${ACTIVE_CONDITION}`,
    limited
  );

  const byId = new Map<number, SocialOpportunity>();
  for (const row of result.rows) {
    const item = normalize(row as Record<string, unknown>);
    byId.set(item.id, item);
  }
  return limited.map((id) => byId.get(id)).filter((item): item is SocialOpportunity => Boolean(item));
}
