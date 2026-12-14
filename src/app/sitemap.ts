import type { MetadataRoute } from "next";
import {
  getSitemapBase,
  getSitemapChunkCount,
  getSitemapOpportunities,
} from "@/lib/queries";
import { PERU_REGIONS } from "@/lib/regions";
import { opportunityHref } from "@/lib/routes";

export const dynamic = "force-dynamic";

export async function generateSitemaps() {
  const total = await getSitemapChunkCount().catch(() => 1);
  return Array.from({ length: total }, (_, id) => ({ id }));
}

export default async function sitemap(props: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

  const opportunities = await getSitemapOpportunities(id);
  const opportunityRoutes: MetadataRoute.Sitemap = opportunities.map((opp) => ({
    url: `${baseUrl}${opportunityHref(opp.category_slug, opp.slug)}`,
    lastModified: new Date(opp.updated_at),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  if (id !== 0) return opportunityRoutes;

  const { categories, guides } = await getSitemapBase();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "hourly", priority: 1.0 },
    { url: `${baseUrl}/guias`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/sobre-nosotros`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/politica-de-privacidad`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terminos-y-condiciones`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/contacto`, changeFrequency: "monthly", priority: 0.4 },
  ];
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/categoria/${cat.slug}`,
    changeFrequency: "hourly",
    priority: 0.8,
  }));
  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${baseUrl}/guias/${guide.slug}`,
    lastModified: new Date(guide.updated_at),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const regionRoutes: MetadataRoute.Sitemap = PERU_REGIONS.map((region) => ({
    url: `${baseUrl}/trabajos-en/${region.slug}`,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...regionRoutes, ...guideRoutes, ...opportunityRoutes];
}
