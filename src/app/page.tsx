import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { OpportunityCard } from "@/components/opportunity-card";
import { OpportunityFeed } from "@/components/opportunity-feed";
import { ChannelButtons } from "@/components/channel-links";
import { SearchBox } from "@/components/search-box";
import { guideCoverImage } from "@/lib/guide-covers";
import { PERU_REGIONS } from "@/lib/regions";
import { opportunityHref } from "@/lib/routes";
import {
  getCategories,
  getCategoryCounts,
  getClosingSoon,
  getFeaturedOpportunity,
  getFeed,
  getPublishedGuides,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}

export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
  const sp = await searchParams;
  return {
    alternates: { canonical: "/" },
    robots: sp.cursor || sp.q ? { index: false, follow: true } : undefined,
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 80) ?? "";
  const cursor = params.cursor ?? null;

  const [categories, counts, feed, closing, jobs, guides, featuredResult] = await Promise.all([
    getCategories(),
    getCategoryCounts(),
    getFeed({ query, cursor }),
    query || cursor ? Promise.resolve([]) : getClosingSoon(4),
    query || cursor
      ? Promise.resolve({ items: [], nextCursor: null, total: 0 })
      : getFeed({ categorySlug: "empleos-y-practicas", limit: 4 }),
    getPublishedGuides(3),
    query || cursor ? Promise.resolve(null) : getFeaturedOpportunity(),
  ]);

  const totalActive = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const opportunities = feed.items;
  const featured = featuredResult;

  return (
    <div className="w-full">
      <section className="border-b">
        <div className="grid w-full gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:px-10">
          <div className="space-y-5">
            <p className="text-sm font-semibold text-muted-foreground">
              {totalActive.toLocaleString("es-PE")} oportunidades vigentes hoy en Perú
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
              Empleo, becas y bonos, explicados claro
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Resumimos salarios, requisitos, fechas y pasos de cada aviso oficial para que postules
              desde tu celular sin perder tiempo.
            </p>

            <SearchBox
              id="buscar"
              action="/"
              defaultValue={query}
              placeholder="Busca cargo, beca, entidad o ciudad"
              submitLabel="Buscar"
            />
          </div>

          {featured && (
            <Link
              href={opportunityHref(featured.category_slug, featured.slug)}
              data-cat={featured.category_slug}
              className="group relative block overflow-hidden rounded-3xl border bg-card"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={featured.image_url ?? ""}
                  alt={featured.title}
                  loading="eager"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-2 p-5">
                <span className="text-xs font-semibold text-muted-foreground">
                  Destacada - {featured.category_name}
                </span>
                <h2 className="line-clamp-3 text-xl font-bold leading-snug sm:text-2xl">
                  {featured.title}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                  Ver requisitos y pasos
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          )}
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-5 sm:px-6 lg:px-10" aria-label="Rubros">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categoria/${cat.slug}`}
              data-cat={cat.slug}
              className="flex shrink-0 items-center gap-2 rounded-full border bg-card px-4 py-2.5 text-sm font-semibold transition-colors active:bg-muted sm:hover:border-foreground/40"
            >
              {cat.name}
              <span className="text-xs font-medium text-muted-foreground">
                {counts[cat.slug] ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-b px-4 py-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-4 rounded-2xl border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="space-y-1">
            <p className="text-sm font-extrabold sm:text-base">
              Recibe alertas de nuevas convocatorias al instante
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Avisos diarios de empleos, becas y subsidios en nuestros canales oficiales de WhatsApp
              y Telegram.
            </p>
          </div>
          <ChannelButtons className="shrink-0" />
        </div>
      </section>

      {closing.length > 0 && (
        <section className="space-y-5 border-b px-4 py-8 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Cierran pronto</h2>
              <p className="text-sm text-muted-foreground">
                Convocatorias con fecha límite próxima.
              </p>
            </div>
            <Link
              href="/categoria/empleos-y-practicas?orden=cierre"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"
            >
              Ver todas por cierre
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {closing.map((item) => (
              <OpportunityCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {jobs.items.length > 0 && (
        <section className="space-y-5 border-b px-4 py-8 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Empleos con sueldo a la vista</h2>
              <p className="text-sm text-muted-foreground">
                Avisos recientes de Empleos Perú y Talento Perú con empresa, salario y ubicación.
              </p>
            </div>
            <Link
              href="/categoria/empleos-y-practicas"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"
            >
              Ver todos los empleos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {jobs.items.map((item) => (
              <OpportunityCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-5 px-4 py-8 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              {query ? `Resultados para "${query}"` : "Recién publicadas"}
            </h2>
            <p className="text-sm text-muted-foreground">
              Fichas con requisitos, pasos y enlace oficial.
            </p>
          </div>
          {query && (
            <Link href="/" className="text-sm font-bold text-primary">
              Limpiar búsqueda
            </Link>
          )}
        </div>

        {opportunities.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-heading text-lg font-bold">No hay fichas para esta búsqueda</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Prueba con otra palabra o explora un rubro.
            </p>
          </div>
        ) : (
          <OpportunityFeed
            key={`${query}|${cursor ?? ""}`}
            initialItems={opportunities}
            initialCursor={feed.nextCursor}
            filters={query ? { q: query } : {}}
            basePath="/"
          />
        )}
      </section>

      <section className="border-t px-4 py-10 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Blog y guías prácticas</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Artículos originales paso a paso sobre CV documentado, becas, licitaciones y trámites.
            </p>
          </div>
          <Link
            href="/guias"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"
          >
            Ver todas las guías
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {guides.length > 0 && (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {guides.map((guide) => (
              <Link
                key={guide.id}
                href={`/guias/${guide.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors active:bg-muted sm:hover:border-foreground/30"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                  <Image
                    src={guideCoverImage(guide.image_url, guide.category_slug, guide.slug)}
                    alt={guide.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    quality={80}
                    loading="lazy"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                    <span>{guide.category_name ?? "Guía"}</span>
                    <span aria-hidden="true">|</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {guide.reading_time_minutes} min
                    </span>
                  </div>
                  <h3 className="line-clamp-2 text-lg font-extrabold leading-snug">
                    {guide.title}
                  </h3>
                  <p className="line-clamp-3 text-sm text-muted-foreground">{guide.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="border-t px-4 py-8 sm:px-6 lg:px-10">
        <div className="space-y-2">
          <h2 className="text-xl font-extrabold sm:text-2xl">Empleos por región en el Perú</h2>
          <p className="text-sm text-muted-foreground">
            Accede directamente a las convocatorias vigentes en tu departamento o en modalidad
            remota.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PERU_REGIONS.map((region) => (
            <Link
              key={region.slug}
              href={`/trabajos-en/${region.slug}`}
              className="rounded-full border bg-card px-3.5 py-2 text-xs font-semibold transition-colors hover:border-foreground/40"
            >
              {region.remote ? "Teletrabajo en Perú" : `Empleos en ${region.name}`}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
