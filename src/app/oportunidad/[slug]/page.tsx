import { notFound, permanentRedirect } from "next/navigation";
import { getOpportunityBySlug, getOpportunityRedirectTarget } from "@/lib/queries";
import { opportunityHref } from "@/lib/routes";

export const dynamic = "force-dynamic";

interface LegacyOpportunityPageProps {
  params: Promise<{ slug: string }>;
}

export default async function LegacyOpportunityPage({ params }: LegacyOpportunityPageProps) {
  const { slug } = await params;
  const item = await getOpportunityBySlug(slug);
  if (item) {
    permanentRedirect(opportunityHref(item.category_slug, item.slug));
  }
  const redirected = await getOpportunityRedirectTarget(slug);
  if (redirected) {
    permanentRedirect(opportunityHref(redirected.category_slug, redirected.slug));
  }
  notFound();
}
