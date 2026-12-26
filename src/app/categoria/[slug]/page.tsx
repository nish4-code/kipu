import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminPanel } from "@/components/admin-panel";
import { CategorySeoContent } from "@/components/category-seo-content";
import { ActiveFilterChips, JobFilters } from "@/components/job-filters";
import { OpportunityFeed } from "@/components/opportunity-feed";
import { SearchBox } from "@/components/search-box";
import { SortSelect } from "@/components/sort-select";
import { TelegramBanner } from "@/components/telegram-banner";
import { getCategorySeo } from "@/lib/category-seo";
import { countActiveFilters, parseFilters, toQuery } from "@/lib/filters";
import { getCategoryBySlug, getFeed, getJobFacets } from "@/lib/queries";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const paginated = Boolean(filters.cursor || filters.query || countActiveFilters(filters) > 0);
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "Categoría no encontrada" };
  }
  const year = new Date().getFullYear();
  const seo = getCategorySeo(category.slug, year);
  return {
    title: seo?.metaTitle ?? category.name,
    description: seo?.metaDescription ?? category.description,
    alternates: { canonical: `/categoria/${category.slug}` },
    robots: paginated ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const rawParams = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const year = new Date().getFullYear();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kipu.vesla.lat";
  const seo = getCategorySeo(category.slug, year);
  const filters = parseFilters(rawParams);
  const active = { ...filters, categorySlug: category.slug };
  const urlFilters = toQuery(active);
  const [feed, facets] = await Promise.all([
    getFeed(active),
    getJobFacets(category.slug),
  ]);

  const showFilters =
    category.slug === "empleos-y-practicas" ||
    facets.departments.length > 0 ||
    facets.salary.some((option) => option.count > 0);
  const hasActiveFilters = countActiveFilters(filters) > 0;
  const totalLabel = filters.query ? "resultados" : "avisos vigentes";
  const clearHref = filters.query
    ? `/categoria/${category.slug}?q=${encodeURIComponent(filters.query)}`
    : `/categoria/${category.slug}`;

  const breadcrumbSchema = buildBreadcrumbSchema(
    [
      { name: "Inicio", path: "/" },
      { name: category.name, path: `/categoria/${category.slug}` },
    ],
    siteUrl
  );
  const faqSchema = seo && seo.faqs.length > 0 ? buildFaqSchema(seo.faqs) : null;

  return (
    <div data-cat={category.slug} className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <section className="border-b px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Inicio
        </Link>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              {seo?.h1 ?? category.name}
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              {seo?.heroLead ?? category.description}
            </p>
            <p className="text-sm font-semibold text-(--c-ink)">
              {seo?.heroProof ?? "Información verificada con enlace directo a la fuente oficial."}
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <SearchBox
              action={`/categoria/${category.slug}`}
              defaultValue={filters.query ?? ""}
              categorySlug={category.slug}
              placeholder={`Buscar en ${category.name}`}
              submitLabel="Buscar"
            />
          </div>
        </div>

        {category.slug === "empleos-y-practicas" && (
          <div className="mt-6">
            <AdminPanel embedded />
          </div>
        )}
      </section>

      <section className="px-4 py-7 sm:px-6 lg:px-10">
        <div
          className={
            showFilters
              ? "grid grid-cols-1 gap-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-8"
              : ""
          }
        >
          {showFilters && (
            <JobFilters facets={facets} active={filters} basePath={`/categoria/${category.slug}`} />
          )}

          <div className="min-w-0 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-heading text-xl font-extrabold sm:text-2xl">
                  {filters.query
                    ? `${feed.total.toLocaleString("es-PE")} ${totalLabel} para "${filters.query}"`
                    : `${seo?.feedHeading ?? category.name} (${feed.total.toLocaleString("es-PE")})`}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {seo?.feedSubtext ??
                    "Revisa requisitos, fecha límite y enlace directo al portal oficial."}
                </p>
              </div>
              <SortSelect
                value={filters.sort ?? "recientes"}
                query={urlFilters}
                basePath={`/categoria/${category.slug}`}
              />
            </div>

            {category.slug === "empleos-y-practicas" && !filters.query && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  href="/categoria/empleos-y-practicas?orden=cierre"
                  className="rounded-xl border bg-card px-4 py-3 transition-colors hover:border-foreground/30"
                >
                  <h3 className="text-sm font-extrabold">Convocatorias CAS que cierran esta semana</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Ordena las plazas vigentes por fecha límite más cercana.
                  </p>
                </Link>
                <Link
                  href="/categoria/empleos-y-practicas?orden=salario"
                  className="rounded-xl border bg-card px-4 py-3 transition-colors hover:border-foreground/30"
                >
                  <h3 className="text-sm font-extrabold">Plazas del Estado con los mejores sueldos</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Consulta primero las convocatorias con mayor remuneración publicada.
                  </p>
                </Link>
              </div>
            )}

            {showFilters && (
              <ActiveFilterChips
                facets={facets}
                active={filters}
                basePath={`/categoria/${category.slug}`}
              />
            )}

            <TelegramBanner categoryName={category.name} />

            {feed.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-10 text-center">
                <p className="font-heading text-lg font-bold">No hay avisos con estos filtros</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prueba con otra palabra clave, amplía el departamento o limpia los filtros activos.
                </p>
                {hasActiveFilters && (
                  <Link href={clearHref} className="mt-4 inline-block text-sm font-bold text-primary">
                    Quitar filtros
                  </Link>
                )}
              </div>
            ) : (
              <OpportunityFeed
                key={`${category.slug}|${JSON.stringify(urlFilters)}|${filters.cursor ?? ""}`}
                initialItems={feed.items}
                initialCursor={feed.nextCursor}
                filters={urlFilters}
                categorySlug={category.slug}
                basePath={`/categoria/${category.slug}`}
              />
            )}
          </div>
        </div>
      </section>

      {seo && <CategorySeoContent seo={seo} categorySlug={category.slug} />}
    </div>
  );
}
