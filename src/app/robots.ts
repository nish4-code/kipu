import type { MetadataRoute } from "next";
import { getSitemapChunkCount } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const total = await getSitemapChunkCount().catch(() => 1);
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin"],
    },
    sitemap: Array.from({ length: total }, (_, id) => `${baseUrl}/sitemap/${id}.xml`),
  };
}
