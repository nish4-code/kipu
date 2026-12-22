import type { MetadataRoute } from "next";
import { pool } from "@/lib/db";
import { PERU_REGIONS } from "@/lib/regions";
import { opportunityHref } from "@/lib/routes";

export const revalidate = 3600;

interface CategoryRow {
  slug: string;
  created_at: Date | string;
}

interface OpportunityRow {
  slug: string;
  category_slug: string;
  last_mod: Date | string;
}

interface GuideRow {
  slug: string;
  last_mod: Date | string;
}

function toInternalUrl(baseUrl: string, baseOrigin: string, path: string): string | null {
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  try {
    const parsed = new URL(path, baseUrl);
    if (parsed.origin !== baseOrigin) return null;
    return parsed.toString().replace(/\/$/, "") === baseUrl ? `${baseUrl}/` : parsed.toString();
  } catch {
    return null;
  }
}

function deduplicate(entries: MetadataRoute.Sitemap, baseOrigin: string): MetadataRoute.Sitemap {
  const seen = new Set<string>();
  const clean: MetadataRoute.Sitemap = [];
  for (const entry of entries) {
    try {
      const parsed = new URL(entry.url);
      if (parsed.origin !== baseOrigin) continue;
    } catch {
      continue;
    }
    if (seen.has(entry.url)) continue;
    seen.add(entry.url);
    clean.push(entry);
  }
  return clean;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kipu.vesla.lat").replace(/\/$/, "");
  const baseOrigin = new URL(baseUrl).origin;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: `${baseUrl}/herramientas`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/herramientas/calculadora-sueldo-neto`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/herramientas/calculadora-experiencia-cas`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/herramientas/generador-cv`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/herramientas/simulacros`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/guias`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/sobre-nosotros`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/politica-de-privacidad`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terminos-y-condiciones`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  const regionRoutes: MetadataRoute.Sitemap = PERU_REGIONS.map((region) => ({
    url: `${baseUrl}/trabajos-en/${region.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  try {
    const [categoriesRes, opportunitiesRes, guidesRes] = await Promise.all([
      pool.query<CategoryRow>(
        `SELECT DISTINCT ON (slug) slug, created_at
         FROM categories
         WHERE LENGTH(TRIM(COALESCE(slug, ''))) >= 2
           AND slug NOT LIKE 'http%'
           AND slug NOT LIKE '%/%'
         ORDER BY slug, sort_order ASC`
      ),
      pool.query<OpportunityRow>(
        `SELECT DISTINCT ON (o.slug)
           o.slug,
           c.slug AS category_slug,
           COALESCE(o.updated_at, o.created_at) AS last_mod
         FROM opportunities o
         INNER JOIN categories c ON c.id = o.category_id
         WHERE o.status = 'active'
           AND o.country_code = 'pe'
           AND o.is_noindex = FALSE
           AND (o.deadline_at IS NULL OR o.deadline_at >= NOW())
           AND LENGTH(TRIM(COALESCE(o.title, ''))) >= 10
           AND LENGTH(TRIM(COALESCE(o.editorial_intro, ''))) >= 100
           AND LENGTH(TRIM(COALESCE(o.slug, ''))) >= 4
           AND o.slug NOT LIKE 'http%'
           AND o.slug NOT LIKE '%/%'
         ORDER BY o.slug, o.id DESC
         LIMIT 45000`
      ),
      pool.query<GuideRow>(
        `SELECT DISTINCT ON (slug)
           slug,
           COALESCE(updated_at, published_at) AS last_mod
         FROM evergreen_guides
         WHERE status = 'published'
           AND LENGTH(TRIM(COALESCE(content_markdown, ''))) >= 300
           AND LENGTH(TRIM(COALESCE(slug, ''))) >= 4
           AND slug NOT LIKE 'http%'
           AND slug NOT LIKE '%/%'
         ORDER BY slug, published_at DESC`
      ),
    ]);

    const categoryRoutes: MetadataRoute.Sitemap = [];
    for (const cat of categoriesRes.rows) {
      const url = toInternalUrl(baseUrl, baseOrigin, `/categoria/${cat.slug}`);
      if (!url) continue;
      categoryRoutes.push({
        url,
        lastModified: new Date(cat.created_at),
        changeFrequency: "hourly",
        priority: 0.8,
      });
    }

    const guideRoutes: MetadataRoute.Sitemap = [];
    for (const guide of guidesRes.rows) {
      const url = toInternalUrl(baseUrl, baseOrigin, `/guias/${guide.slug}`);
      if (!url) continue;
      guideRoutes.push({
        url,
        lastModified: new Date(guide.last_mod),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }

    const opportunityRoutes: MetadataRoute.Sitemap = [];
    for (const opp of opportunitiesRes.rows) {
      const url = toInternalUrl(baseUrl, baseOrigin, opportunityHref(opp.category_slug, opp.slug));
      if (!url) continue;
      opportunityRoutes.push({
        url,
        lastModified: new Date(opp.last_mod),
        changeFrequency: "daily",
        priority: 0.9,
      });
    }

    return deduplicate(
      [
        ...staticRoutes,
        ...categoryRoutes,
        ...regionRoutes,
        ...guideRoutes,
        ...opportunityRoutes,
      ],
      baseOrigin
    );
  } catch {
    return deduplicate([...staticRoutes, ...regionRoutes], baseOrigin);
  }
}
