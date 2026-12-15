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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kipu.vesla.lat").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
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
        `SELECT slug, created_at
         FROM categories
         ORDER BY sort_order ASC`
      ),
      pool.query<OpportunityRow>(
        `SELECT o.slug, c.slug AS category_slug, COALESCE(o.updated_at, o.created_at) AS last_mod
         FROM opportunities o
         INNER JOIN categories c ON c.id = o.category_id
         WHERE o.status = 'active'
           AND o.is_noindex = FALSE
           AND (o.deadline_at IS NULL OR o.deadline_at >= NOW())
         ORDER BY o.id DESC
         LIMIT 45000`
      ),
      pool.query<GuideRow>(
        `SELECT slug, COALESCE(updated_at, published_at) AS last_mod
         FROM evergreen_guides
         WHERE status = 'published'
         ORDER BY published_at DESC`
      ),
    ]);

    const categoryRoutes: MetadataRoute.Sitemap = categoriesRes.rows.map((cat) => ({
      url: `${baseUrl}/categoria/${cat.slug}`,
      lastModified: new Date(cat.created_at),
      changeFrequency: "hourly",
      priority: 0.8,
    }));

    const guideRoutes: MetadataRoute.Sitemap = guidesRes.rows.map((guide) => ({
      url: `${baseUrl}/guias/${guide.slug}`,
      lastModified: new Date(guide.last_mod),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    const opportunityRoutes: MetadataRoute.Sitemap = opportunitiesRes.rows.map((opp) => ({
      url: `${baseUrl}${opportunityHref(opp.category_slug, opp.slug)}`,
      lastModified: new Date(opp.last_mod),
      changeFrequency: "daily",
      priority: 0.9,
    }));

    return [
      ...staticRoutes,
      ...categoryRoutes,
      ...regionRoutes,
      ...guideRoutes,
      ...opportunityRoutes,
    ];
  } catch {
    return [...staticRoutes, ...regionRoutes];
  }
}
