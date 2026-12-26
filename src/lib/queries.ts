import { unstable_cache } from "next/cache";
import { pool } from "./db";
import { SALARY_BUCKETS, salaryBucketRange, type FeedFilters } from "./filters";
import type {
  Category,
  EvergreenGuide,
  FeedPage,
  JobFacets,
  Opportunity,
  OpportunityListItem,
  Suggestion,
} from "./types";

export const FEED_PAGE_SIZE = 12;
const CACHE_TAG = "opportunities";

const ISO = (column: string) =>
  `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`;

const LIST_COLUMNS = `
  o.id, o.slug, c.slug AS category_slug, c.name AS category_name, c.icon_name AS category_icon,
  o.title, o.image_url, o.status, ${ISO("o.deadline_at")} AS deadline_at,
  ${ISO("o.published_at")} AS published_at,
  e.name AS entity_name, e.short_name AS entity_short_name, o.location, o.benefit_summary,
  o.source_key, o.sector_name, o.contract_type, o.work_schedule, o.education_level,
  o.salary_min::float8 AS salary_min, o.salary_max::float8 AS salary_max, o.salary_currency, o.salary_period, o.salary_disclosed,
  o.salary_note, o.department_name, o.company_logo_url, o.open_positions, o.is_remote`;

const LIST_JOINS = `
  FROM opportunities o
  INNER JOIN categories c ON c.id = o.category_id
  INNER JOIN entities e ON e.id = o.entity_id`;

const FULL_COLUMNS = `
  o.id, o.source_hash, o.slug, o.category_id,
  c.slug AS category_slug, c.name AS category_name, c.icon_name AS category_icon,
  o.entity_id, e.slug AS entity_slug, e.name AS entity_name, e.short_name AS entity_short_name,
  o.external_code, o.title, o.meta_description, o.location, o.benefit_summary, o.modality,
  o.published_at, o.deadline_at, o.editorial_intro, o.requirements, o.application_steps,
  o.contextual_block_title, o.contextual_checklist, o.faqs, o.summary_table,
  o.image_url, o.official_source_url, o.official_source_label, o.status, o.noindex_after, o.is_noindex,
  o.source_key, o.sector_name, o.contract_type, o.work_schedule, o.education_level,
  o.experience_years, o.salary_min::float8 AS salary_min, o.salary_max::float8 AS salary_max, o.salary_currency, o.salary_period,
  o.salary_disclosed, o.salary_note, o.department_code, o.province_code, o.district_code,
  o.department_name, o.company_logo_url, o.open_positions, o.application_url, o.is_remote`;

export function normalizeSearch(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function buildPrefixQuery(input: string): string | null {
  const tokens = normalizeSearch(input)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0)
    .slice(0, 6);
  if (tokens.length === 0) return null;
  return tokens.map((t) => `${t}:*`).join(" & ");
}

const SALARY_EXPR = "COALESCE(o.salary_max, o.salary_min)";
const NEVER_PAST = "'1970-01-01'::timestamptz";
const NEVER_FUTURE = "'9999-12-31'::timestamptz";

function encodeCursor(sort: string, value: string, id: number): string {
  return Buffer.from(`${sort}\t${value}\t${id}`, "utf8").toString("base64url");
}

function decodeCursor(input: string): { sort: string; value: string; id: string } | null {
  try {
    const decoded = Buffer.from(input, "base64url").toString("utf8");
    const [sort, value, id] = decoded.split("\t");
    if (!sort || !value || !id) return null;
    if (!/^\d{1,18}$/.test(id)) return null;
    if (sort === "salario" && !/^-?\d+(\.\d+)?$/.test(value)) return null;
    if ((sort === "recientes" || sort === "cierre") && !/^\d{4}-\d{2}-\d{2}T/.test(value)) {
      return null;
    }
    return { sort, value, id };
  } catch {
    return null;
  }
}

async function runFeed(params: FeedFilters): Promise<FeedPage> {
  const limit = Math.min(Math.max(params.limit ?? FEED_PAGE_SIZE, 1), 48);
  const sort = params.sort ?? "recientes";
  const values: unknown[] = [];
  const conditions: string[] = ["o.status = 'active'", "o.country_code = 'pe'"];

  if (params.categorySlug) {
    values.push(params.categorySlug);
    conditions.push(`o.category_id = (SELECT id FROM categories WHERE slug = $${values.length})`);
  }

  const tsQuery = params.query ? buildPrefixQuery(params.query) : null;
  if (tsQuery) {
    values.push(tsQuery);
    conditions.push(`o.search_vector @@ to_tsquery('simple', $${values.length})`);
  }

  if (params.salary) {
    const range = salaryBucketRange(params.salary);
    conditions.push(`o.salary_disclosed = TRUE AND ${SALARY_EXPR} IS NOT NULL`);
    if (range.min !== undefined) {
      values.push(range.min);
      conditions.push(`${SALARY_EXPR} > $${values.length}`);
    }
    if (range.max !== undefined) {
      values.push(range.max);
      conditions.push(`${SALARY_EXPR} <= $${values.length}`);
    }
  }

  if (params.department) {
    values.push(params.department);
    conditions.push(`o.department_name = $${values.length}`);
  }
  if (params.contract) {
    values.push(params.contract);
    conditions.push(`o.contract_type = $${values.length}`);
  }
  if (params.schedule) {
    values.push(params.schedule);
    conditions.push(`o.work_schedule = $${values.length}`);
  }
  if (params.education) {
    values.push(params.education);
    conditions.push(`o.education_level = $${values.length}`);
  }
  if (params.sector) {
    values.push(params.sector);
    conditions.push(`o.sector_name = $${values.length}`);
  }
  if (params.remote) {
    conditions.push("o.is_remote = TRUE");
  }
  if (params.since) {
    const hours = params.since === "24h" ? 24 : params.since === "7d" ? 168 : 720;
    conditions.push(`o.published_at >= NOW() - INTERVAL '${hours} hours'`);
  }

  const orderClause =
    sort === "salario"
      ? `${SALARY_EXPR} DESC NULLS LAST, o.id DESC`
      : sort === "cierre"
        ? `COALESCE(o.deadline_at, ${NEVER_FUTURE}) ASC, o.id ASC`
        : `COALESCE(o.published_at, ${NEVER_PAST}) DESC, o.id DESC`;

  const cursorValueExpr =
    sort === "salario"
      ? `COALESCE(${SALARY_EXPR}, -1)::text`
      : sort === "cierre"
        ? ISO(`COALESCE(o.deadline_at, ${NEVER_FUTURE})`)
        : ISO(`COALESCE(o.published_at, ${NEVER_PAST})`);

  const cursor = params.cursor ? decodeCursor(params.cursor) : null;
  if (cursor && cursor.sort === sort) {
    values.push(cursor.value);
    const valueIndex = values.length;
    values.push(cursor.id);
    const idIndex = values.length;
    if (sort === "salario") {
      conditions.push(
        `(COALESCE(${SALARY_EXPR}, -1), o.id) < ($${valueIndex}::numeric, $${idIndex}::bigint)`
      );
    } else if (sort === "cierre") {
      conditions.push(
        `(COALESCE(o.deadline_at, ${NEVER_FUTURE}), o.id) > ($${valueIndex}::timestamptz, $${idIndex}::bigint)`
      );
    } else {
      conditions.push(
        `(COALESCE(o.published_at, ${NEVER_PAST}), o.id) < ($${valueIndex}::timestamptz, $${idIndex}::bigint)`
      );
    }
  }

  values.push(limit + 1);

  const result = await pool.query<
    OpportunityListItem & { cursor_value: string; total_count: string }
  >(
    `SELECT ${LIST_COLUMNS}, ${cursorValueExpr} AS cursor_value, COUNT(*) OVER() AS total_count
     ${LIST_JOINS}
     WHERE ${conditions.join(" AND ")}
     ORDER BY ${orderClause}
     LIMIT $${values.length}`,
    values
  );

  const hasMore = result.rows.length > limit;
  const rows = hasMore ? result.rows.slice(0, limit) : result.rows;
  const total = Number(result.rows[0]?.total_count ?? 0);
  const last = rows[rows.length - 1];
  const nextCursor =
    hasMore && last ? encodeCursor(sort, last.cursor_value, last.id) : null;
  return { items: rows, nextCursor, total };
}

const cachedFeed = unstable_cache(
  async (key: string) => runFeed(JSON.parse(key) as FeedFilters),
  ["feed"],
  { revalidate: 60, tags: [CACHE_TAG] }
);

export async function getFeed(params: FeedFilters): Promise<FeedPage> {
  if (params.query && params.query.trim().length > 0) {
    return runFeed(params);
  }
  if (params.cursor) {
    return runFeed(params);
  }
  return cachedFeed(JSON.stringify(params));
}

const cachedFeatured = unstable_cache(
  async (): Promise<OpportunityListItem | null> => {
    const result = await pool.query<OpportunityListItem>(
      `SELECT ${LIST_COLUMNS}
       ${LIST_JOINS}
       WHERE o.status = 'active' AND o.country_code = 'pe'
         AND o.image_url IS NOT NULL AND o.image_url <> ''
       ORDER BY COALESCE(o.published_at, ${NEVER_PAST}) DESC, o.id DESC
       LIMIT 1`
    );
    return result.rows[0] ?? null;
  },
  ["featured"],
  { revalidate: 60, tags: [CACHE_TAG] }
);

export async function getFeaturedOpportunity(): Promise<OpportunityListItem | null> {
  return cachedFeatured();
}

const FACET_LIMIT = 24;

export const getJobFacets = unstable_cache(
  async (categorySlug: string): Promise<JobFacets> => {
    const scope = `o.status = 'active' AND o.country_code = 'pe' AND o.category_id = (SELECT id FROM categories WHERE slug = $1)`;

    const runColumnFacet = async (column: string, limit = FACET_LIMIT) => {
      const result = await pool.query<{ value: string; count: number }>(
        `SELECT o.${column} AS value, COUNT(*)::int AS count
         FROM opportunities o
         WHERE ${scope} AND o.${column} IS NOT NULL AND o.${column} <> ''
         GROUP BY 1
         ORDER BY count DESC, value ASC
         LIMIT ${limit}`,
        [categorySlug]
      );
      return result.rows.map((row) => ({ value: row.value, label: row.value, count: row.count }));
    };

    const [totalResult, departments, contracts, schedules, educations, sectors, salaryRows] =
      await Promise.all([
        pool.query<{ total: number }>(
          `SELECT COUNT(*)::int AS total FROM opportunities o WHERE ${scope}`,
          [categorySlug]
        ),
        runColumnFacet("department_name", 100),
        runColumnFacet("contract_type", 12),
        runColumnFacet("work_schedule", 12),
        runColumnFacet("education_level", 30),
        runColumnFacet("sector_name", 60),
        pool.query<{ bucket: string; count: number }>(
          `SELECT CASE
             WHEN ${SALARY_EXPR} <= 1500 THEN 'hasta-1500'
             WHEN ${SALARY_EXPR} <= 2500 THEN '1500-2500'
             WHEN ${SALARY_EXPR} <= 4000 THEN '2500-4000'
             ELSE 'mas-4000'
            END AS bucket, COUNT(*)::int AS count
           FROM opportunities o
           WHERE ${scope} AND o.salary_disclosed = TRUE AND ${SALARY_EXPR} IS NOT NULL
           GROUP BY 1`,
          [categorySlug]
        ),
      ]);

    const salaryCounts = new Map(salaryRows.rows.map((row) => [row.bucket, row.count]));
    const salary = SALARY_BUCKETS.map((bucket) => ({
      value: bucket.value,
      label: bucket.label,
      count: salaryCounts.get(bucket.value) ?? 0,
    }));

    return {
      departments,
      contracts,
      schedules,
      educations,
      sectors,
      salary,
      total: totalResult.rows[0]?.total ?? 0,
    };
  },
  ["job-facets"],
  { revalidate: 120, tags: [CACHE_TAG] }
);


export async function searchSuggestions(
  rawQuery: string,
  categorySlug?: string
): Promise<Suggestion[]> {
  const tsQuery = buildPrefixQuery(rawQuery);
  if (!tsQuery) return [];

  const categoryClause = categorySlug
    ? "AND o.category_id = (SELECT id FROM categories WHERE slug = $2)"
    : "";
  const baseValues: unknown[] = categorySlug ? [tsQuery, categorySlug] : [tsQuery];

  const primary = await pool.query<Suggestion>(
    `SELECT o.slug, o.title, c.slug AS category_slug, c.name AS category_name, e.short_name AS entity_short_name
     ${LIST_JOINS}
     WHERE o.status = 'active'
       AND o.country_code = 'pe'
       AND o.search_vector @@ to_tsquery('simple', $1)
       ${categoryClause}
     ORDER BY ts_rank(o.search_vector, to_tsquery('simple', $1)) DESC, o.id DESC
     LIMIT 6`,
    baseValues
  );

  if (primary.rows.length >= 4) return primary.rows;

  const normalized = normalizeSearch(rawQuery);
  if (normalized.length < 3) return primary.rows;

  const fuzzyValues: unknown[] = categorySlug ? [normalized, categorySlug] : [normalized];
  const fuzzy = await pool.query<Suggestion>(
    `SELECT o.slug, o.title, c.slug AS category_slug, c.name AS category_name, e.short_name AS entity_short_name
     ${LIST_JOINS}
     WHERE o.status = 'active'
       AND o.country_code = 'pe'
       AND word_similarity($1, o.title_search) > 0.4
       ${categoryClause}
     ORDER BY word_similarity($1, o.title_search) DESC, o.id DESC
     LIMIT 6`,
    fuzzyValues
  );

  const seen = new Set(primary.rows.map((r) => r.slug));
  const merged = [...primary.rows];
  for (const row of fuzzy.rows) {
    if (!seen.has(row.slug) && merged.length < 6) merged.push(row);
  }
  return merged;
}

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const result = await pool.query<Category>(
      `SELECT id, slug, name, description, icon_name, sort_order
       FROM categories ORDER BY sort_order ASC, name ASC`
    );
    return result.rows;
  },
  ["categories"],
  { revalidate: 3600, tags: ["categories"] }
);

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export const getCategoryCounts = unstable_cache(
  async (): Promise<Record<string, number>> => {
    const result = await pool.query<{ slug: string; total: string }>(
      `SELECT c.slug, COUNT(o.id)::text AS total
       FROM categories c
       LEFT JOIN opportunities o ON o.category_id = c.id AND o.status = 'active' AND o.country_code = 'pe'
       GROUP BY c.slug`
    );
    const counts: Record<string, number> = {};
    for (const row of result.rows) counts[row.slug] = Number(row.total);
    return counts;
  },
  ["category-counts"],
  { revalidate: 120, tags: [CACHE_TAG] }
);

export const getClosingSoon = unstable_cache(
  async (limit: number): Promise<OpportunityListItem[]> => {
    const result = await pool.query<OpportunityListItem>(
      `SELECT ${LIST_COLUMNS} ${LIST_JOINS}
       WHERE o.status = 'active'
         AND o.country_code = 'pe'
         AND o.deadline_at IS NOT NULL
         AND o.deadline_at BETWEEN NOW() AND NOW() + INTERVAL '14 days'
       ORDER BY o.deadline_at ASC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  },
  ["closing-soon"],
  { revalidate: 300, tags: [CACHE_TAG] }
);

export async function getOpportunityBySlug(slug: string): Promise<Opportunity | null> {
  const result = await pool.query<Opportunity>(
    `SELECT ${FULL_COLUMNS} ${LIST_JOINS} WHERE o.slug = $1 AND o.country_code = 'pe' LIMIT 1`,
    [slug]
  );
  return result.rows[0] ?? null;
}

export async function getOpportunityRedirectTarget(
  legacySlug: string
): Promise<{ slug: string; category_slug: string } | null> {
  try {
    const result = await pool.query<{ slug: string; category_slug: string }>(
      `SELECT o.slug, c.slug AS category_slug
       FROM opportunities o
       INNER JOIN categories c ON c.id = o.category_id
       WHERE o.legacy_slug = $1 AND o.country_code = 'pe'
       LIMIT 1`,
      [legacySlug]
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function getActiveRelatedOpportunities(
  categoryId: number,
  excludeId: number,
  limit = 3
): Promise<OpportunityListItem[]> {
  const result = await pool.query<OpportunityListItem>(
    `SELECT ${LIST_COLUMNS} ${LIST_JOINS}
     WHERE o.category_id = $1 AND o.id <> $2 AND o.status = 'active'
       AND o.country_code = 'pe'
     ORDER BY o.id DESC
     LIMIT $3`,
    [categoryId, excludeId, limit]
  );
  return result.rows;
}

const GUIDE_COLUMNS = `
  g.id, g.slug, g.category_id,
  c.slug AS category_slug, c.name AS category_name,
  g.title, g.meta_description, g.excerpt, g.image_url, g.content_markdown,
  g.reading_time_minutes, g.word_count, g.faqs, g.published_at, g.updated_at`;

export async function getPublishedGuides(limit = 20): Promise<EvergreenGuide[]> {
  const result = await pool.query<EvergreenGuide>(
    `SELECT ${GUIDE_COLUMNS}
     FROM evergreen_guides g
     LEFT JOIN categories c ON c.id = g.category_id
     WHERE g.status = 'published'
     ORDER BY g.published_at DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function getGuideBySlug(slug: string): Promise<EvergreenGuide | null> {
  const result = await pool.query<EvergreenGuide>(
    `SELECT ${GUIDE_COLUMNS}
     FROM evergreen_guides g
     LEFT JOIN categories c ON c.id = g.category_id
     WHERE g.slug = $1 AND g.status = 'published'
     LIMIT 1`,
    [slug]
  );
  return result.rows[0] ?? null;
}

export const SITEMAP_CHUNK = 5000;

export async function getSitemapChunkCount(): Promise<number> {
  const result = await pool.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM opportunities WHERE status = 'active' AND is_noindex = FALSE AND country_code = 'pe'`
  );
  return Math.max(1, Math.ceil(Number(result.rows[0].total) / SITEMAP_CHUNK));
}

export async function getSitemapOpportunities(
  chunk: number
): Promise<{ slug: string; category_slug: string; updated_at: string }[]> {
  const result = await pool.query<{ slug: string; category_slug: string; updated_at: string }>(
    `SELECT o.slug, c.slug AS category_slug, ${ISO("o.updated_at")} AS updated_at
     FROM opportunities o
     INNER JOIN categories c ON c.id = o.category_id
     WHERE o.status = 'active' AND o.is_noindex = FALSE AND o.country_code = 'pe'
     ORDER BY o.id DESC
     LIMIT $1 OFFSET $2`,
    [SITEMAP_CHUNK, chunk * SITEMAP_CHUNK]
  );
  return result.rows;
}

export async function getSitemapBase(): Promise<{
  categories: { slug: string }[];
  guides: { slug: string; updated_at: string }[];
}> {
  const [cats, guides] = await Promise.all([
    pool.query<{ slug: string }>("SELECT slug FROM categories ORDER BY sort_order ASC"),
    pool.query<{ slug: string; updated_at: string }>(
      `SELECT slug, ${ISO("updated_at")} AS updated_at
       FROM evergreen_guides WHERE status = 'published' ORDER BY published_at DESC`
    ),
  ]);
  return { categories: cats.rows, guides: guides.rows };
}
