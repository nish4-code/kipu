import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CalendarRange,
  Clock,
  FileText,
  GraduationCap,
} from "lucide-react";
import { ChannelButtons } from "@/components/channel-links";
import { OpportunityCard } from "@/components/opportunity-card";
import { OpportunityFeed } from "@/components/opportunity-feed";
import { SearchBox } from "@/components/search-box";
import { guideCoverImage } from "@/lib/guide-covers";
import {
  getCategories,
  getCategoryCounts,
  getClosingSoon,
  getFeaturedOpportunity,
  getFeed,
  getPublishedGuides,
} from "@/lib/queries";
import { PERU_REGIONS } from "@/lib/regions";
import { opportunityHref } from "@/lib/routes";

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

const HOME_TOOLS = [
  {
    href: "/herramientas/calculadora-sueldo-neto",
    title: "Calculadora de Sueldo Neto",
    detail: "Calcula tu sueldo líquido en CAS, 728 o locación con AFP, ONP y 5.ª categoría.",
    icon: Calculator,
  },
  {
    href: "/herramientas/calculadora-experiencia-cas",
    title: "Calculadora de Experiencia CAS",
    detail: "Suma tus constancias en años, meses y días sin contar periodos traslapados.",
    icon: CalendarRange,
  },
  {
    href: "/herramientas/generador-cv",
    title: "Generador de CV en PDF",
    detail: "Arma tu currículum en 4 plantillas limpias compatibles con filtros ATS.",
    icon: FileText,
  },
  {
    href: "/herramientas/simulacros",
    title: "Simulacros MTC, SERVIR y Beca 18",
    detail: "Practica con preguntas reales y obtén tu puntaje y corrección al instante.",
    icon: GraduationCap,
  },
];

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
              {totalActive.toLocaleString("es-PE")} convocatorias y avisos vigentes hoy en Perú
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.06] sm:text-6xl">
              Convocatorias, becas y trámites del Perú en fichas claras
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Traducimos bases oficiales de Talento Perú, Empleos Perú, PRONABEC, MIVIVIENDA y
              SEACE en resúmenes directos con sueldo, requisitos, fechas límite y enlace oficial.
            </p>

            <SearchBox
              id="buscar"
              action="/"
              defaultValue={query}
              placeholder="Busca cargo CAS, beca, subsidio, entidad o ciudad"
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
                  Revisar requisitos y fechas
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
              Alertas diarias de nuevas convocatorias sin revisar diez portales
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Publicamos las mejores plazas CAS, becas y bonos del día en nuestros canales gratuitos
              de WhatsApp y Telegram.
            </p>
          </div>
          <ChannelButtons className="shrink-0" />
        </div>
      </section>

      {closing.length > 0 && (
        <section className="space-y-5 border-b px-4 py-8 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Cierran en los próximos días</h2>
              <p className="text-sm text-muted-foreground">
                Plazas y convocatorias con fecha límite cercana para postular a tiempo.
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
              <h2 className="text-2xl font-extrabold">Convocatorias CAS y empleos con sueldo visible</h2>
              <p className="text-sm text-muted-foreground">
                Vacantes vigentes de Talento Perú y Empleos Perú con salario, entidad y ubicación.
              </p>
            </div>
            <Link
              href="/categoria/empleos-y-practicas"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"
            >
              Explorar convocatorias CAS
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

      {!query && !cursor && (
        <section className="space-y-5 border-b px-4 py-8 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Herramientas gratuitas para postulantes</h2>
              <p className="text-sm text-muted-foreground">
                Calcula tu sueldo neto, suma tu experiencia CAS, crea tu CV en PDF y practica
                simulacros sin registrarte.
              </p>
            </div>
            <Link
              href="/herramientas"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"
            >
              Ver todas las herramientas
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOME_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-base font-extrabold leading-snug">{tool.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{tool.detail}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">
                    Usar gratis
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-5 px-4 py-8 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              {query ? `Resultados para "${query}"` : "Últimas oportunidades publicadas"}
            </h2>
            <p className="text-sm text-muted-foreground">
              Fichas verificadas con requisitos clave, pasos de postulación y enlace oficial.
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
            <p className="font-heading text-lg font-bold">No encontramos fichas para esta búsqueda</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Prueba con un cargo más general o selecciona una categoría arriba.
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
            <h2 className="text-2xl font-extrabold sm:text-3xl">Guías prácticas para postular</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Manuales paso a paso sobre CV documentado para el Estado, becas PRONABEC, licitaciones
              SEACE y trámites frecuentes.
            </p>
          </div>
          <Link
            href="/guias"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary"
          >
            Ver las 12 guías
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
          <h2 className="text-xl font-extrabold sm:text-2xl">Empleos por departamento en Perú</h2>
          <p className="text-sm text-muted-foreground">
            Entra directo a las convocatorias vigentes en tu región o filtra solo trabajos remotos.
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
