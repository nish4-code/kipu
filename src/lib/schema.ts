import type { EvergreenGuide, Opportunity } from "./types";
import { opportunityHref } from "./routes";

function mapEmploymentType(contractType: string | null, modality: string): string {
  const value = `${contractType ?? ""} ${modality}`.toLowerCase();
  if (value.includes("practic")) return "INTERN";
  if (value.includes("parcial") || value.includes("part")) return "PART_TIME";
  if (value.includes("cas") || value.includes("temporal") || value.includes("determinado") || value.includes("locacion")) {
    return "CONTRACTOR";
  }
  return "FULL_TIME";
}

function mapSalaryUnit(period: string | null): string {
  const value = (period ?? "").toLowerCase();
  if (value.startsWith("hora")) return "HOUR";
  if (value.startsWith("dia") || value.startsWith("día")) return "DAY";
  if (value.startsWith("semana")) return "WEEK";
  if (value.startsWith("anual") || value.startsWith("año") || value.startsWith("ano")) return "YEAR";
  return "MONTH";
}

export function buildJobPostingSchema(item: Opportunity, siteUrl: string) {
  const baseUrl = siteUrl.replace(/\/$/, "");
  const canonicalUrl = `${baseUrl}${opportunityHref(item.category_slug, item.slug)}`;
  const descriptionParts = [
    item.editorial_intro,
    item.requirements.length > 0 ? `Requisitos: ${item.requirements.join(" ")}` : "",
    item.application_steps.length > 0 ? `Pasos: ${item.application_steps.join(" ")}` : "",
  ].filter(Boolean);

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: item.title,
    description: descriptionParts.join("\n\n"),
    identifier: {
      "@type": "PropertyValue",
      name: item.entity_name,
      value: item.external_code ?? String(item.id),
    },
    datePosted: item.published_at,
    employmentType: mapEmploymentType(item.contract_type ?? null, item.modality),
    hiringOrganization: {
      "@type": "Organization",
      name: item.entity_name,
      ...(item.company_logo_url ? { logo: item.company_logo_url } : {}),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: item.location,
        addressRegion: item.department_name ?? item.location,
        addressCountry: "PE",
      },
    },
    url: canonicalUrl,
    directApply: false,
  };

  if (item.deadline_at) {
    schema.validThrough = item.deadline_at;
  }

  if (item.is_remote) {
    schema.jobLocationType = "TELECOMMUTE";
    schema.applicantLocationRequirements = {
      "@type": "Country",
      name: "Perú",
    };
  }

  if (item.salary_disclosed && (item.salary_min || item.salary_max)) {
    const minVal = item.salary_min ?? item.salary_max;
    const maxVal = item.salary_max ?? item.salary_min;
    schema.baseSalary = {
      "@type": "MonetaryAmount",
      currency: item.salary_currency ?? "PEN",
      value: {
        "@type": "QuantitativeValue",
        minValue: minVal,
        maxValue: maxVal,
        unitText: mapSalaryUnit(item.salary_period),
      },
    };
  }

  return schema;
}

export function buildBreadcrumbSchema(
  crumbs: { name: string; path: string }[],
  siteUrl: string
) {
  const baseUrl = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${baseUrl}${crumb.path}`,
    })),
  };
}

export function buildArticleSchema(guide: EvergreenGuide, siteUrl: string, siteName: string) {
  const baseUrl = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.meta_description,
    datePublished: guide.published_at,
    dateModified: guide.updated_at,
    wordCount: guide.word_count,
    mainEntityOfPage: `${baseUrl}/guias/${guide.slug}`,
    author: {
      "@type": "Organization",
      name: siteName,
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
    },
    ...(guide.image_url
      ? {
          image: [
            guide.image_url.startsWith("http")
              ? guide.image_url
              : `${baseUrl}${guide.image_url}`,
          ],
        }
      : {}),
  };
}

export function buildWebsiteSchema(siteUrl: string, siteName: string) {
  const baseUrl = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    alternateName: ["Kipu Perú", "Kipu Convocatorias"],
    url: baseUrl,
    inLanguage: "es-PE",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildOrganizationSchema(siteUrl: string, siteName: string) {
  const baseUrl = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    alternateName: "Kipu Perú",
    url: baseUrl,
    areaServed: "PE",
  };
}

export function buildItemListSchema(
  name: string,
  items: { title: string; url: string }[],
  siteUrl: string
) {
  const baseUrl = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.title,
      url: `${baseUrl}${entry.url}`,
    })),
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
