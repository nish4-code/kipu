import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { OpportunityDetail } from "@/components/opportunity-detail";
import {
  getActiveRelatedOpportunities,
  getOpportunityBySlug,
  getOpportunityRedirectTarget,
} from "@/lib/queries";
import { categoryForSection, opportunityHref, sectionForCategory } from "@/lib/routes";

export const dynamic = "force-dynamic";

interface NicheDetailProps {
  params: Promise<{ section: string; slug: string }>;
}

export async function generateMetadata({ params }: NicheDetailProps): Promise<Metadata> {
  const { section, slug } = await params;
  if (!categoryForSection(section)) {
    return { title: "No encontrado" };
  }
  const item = await getOpportunityBySlug(slug);
  if (!item) {
    return { title: "Oportunidad no encontrada" };
  }

  return {
    title: item.title,
    description: item.meta_description,
    alternates: { canonical: opportunityHref(item.category_slug, item.slug) },
    robots: item.is_noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: item.image_url ? { images: [item.image_url] } : undefined,
  };
}

export default async function NicheOpportunityPage({ params }: NicheDetailProps) {
  const { section, slug } = await params;
  if (!categoryForSection(section)) {
    notFound();
  }

  const item = await getOpportunityBySlug(slug);
  if (!item) {
    const redirected = await getOpportunityRedirectTarget(slug);
    if (redirected) {
      permanentRedirect(opportunityHref(redirected.category_slug, redirected.slug));
    }
    notFound();
  }

  const canonicalSection = sectionForCategory(item.category_slug);
  if (canonicalSection !== section) {
    permanentRedirect(opportunityHref(item.category_slug, item.slug));
  }

  const related = await getActiveRelatedOpportunities(item.category_id, item.id, 3);
  return <OpportunityDetail item={item} related={related} />;
}
