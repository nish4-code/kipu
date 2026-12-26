import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { OpportunityFeed } from "@/components/opportunity-feed";
import { SearchBox } from "@/components/search-box";
import { getFeed } from "@/lib/queries";
import { PERU_REGIONS, findRegionBySlug } from "@/lib/regions";
import { opportunityHref } from "@/lib/routes";
import { buildBreadcrumbSchema, buildItemListSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

interface RegionPageProps {
  params: Promise<{ region: string }>;
  searchParams: Promise<{ cursor?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: RegionPageProps): Promise<Metadata> {
  const { region } = await params;
  const sp = await searchParams;
  const info = findRegionBySlug(region);
  if (!info) {
    return { title: "Región no encontrada" };
  }

  const year = new Date().getFullYear();
  const title = info.remote
    ? `Empleos Remotos y Teletrabajo en Perú ${year} | Plazas Vigentes`
    : `Convocatorias CAS y Empleos en ${info.name} ${year} | Plazas Vigentes`;
  const description = info.remote
    ? `Ofertas vigentes de teletrabajo y empleo remoto en el Perú (${year}) con salario visible, requisitos y enlace directo oficial.`
    : `Revisa las convocatorias CAS, Empleos Perú y prácticas vigentes en ${info.name} (${year}). Consulta sueldos, requisitos y postula en el portal oficial.`;

  return {
    title,
    description,
    alternates: { canonical: `/trabajos-en/${info.slug}` },
    robots: sp.cursor ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function RegionJobsPage({ params, searchParams }: RegionPageProps) {
  const { region } = await params;
  const sp = await searchParams;
  const info = findRegionBySlug(region);
  if (!info) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const year = new Date().getFullYear();
  const feedFilters = {
    categorySlug: "empleos-y-practicas",
    department: info.department ?? undefined,
    remote: info.remote ?? false,
    cursor: sp.cursor ?? null,
  };
  const feed = await getFeed(feedFilters);

  const heading = info.remote
    ? `Empleos remotos y teletrabajo en Perú ${year}`
    : `Convocatorias CAS y empleos en ${info.name} ${year}`;

  const breadcrumbSchema = buildBreadcrumbSchema(
    [
      { name: "Inicio", path: "/" },
      { name: "Empleos y Prácticas", path: "/categoria/empleos-y-practicas" },
      { name: info.name, path: `/trabajos-en/${info.slug}` },
    ],
    siteUrl
  );

  const itemListSchema = buildItemListSchema(
    heading,
    feed.items.slice(0, 12).map((item) => ({
      title: item.title,
      url: opportunityHref(item.category_slug, item.slug),
    })),
    siteUrl
  );

  const queryFilters: Record<string, string> = {};
  if (info.department) queryFilters.dep = info.department;
  if (info.remote) queryFilters.remoto = "1";

  return (
    <div data-cat="empleos-y-practicas" className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <section className="border-b px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <Link
          href="/categoria/empleos-y-practicas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Todos los empleos
        </Link>

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold">
              <MapPin className="h-3.5 w-3.5" />
              {info.name}
            </span>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">{heading}</h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              {feed.total.toLocaleString("es-PE")} avisos vigentes en {info.name} recopilados de
              Talento Perú (SERVIR) y Empleos Perú con salario, requisitos clave y enlace directo a
              las bases oficiales.
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <SearchBox
              action="/categoria/empleos-y-practicas"
              categorySlug="empleos-y-practicas"
              placeholder={`Buscar cargo o empresa en ${info.name}`}
              submitLabel="Buscar"
            />
          </div>
        </div>
      </section>

      <section className="space-y-6 px-4 py-8 sm:px-6 lg:px-10">
        {feed.items.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-heading text-lg font-bold">
              No hay vacantes publicadas hoy en {info.name}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Revisa los empleos vigentes en otras regiones del Perú o en modalidad teletrabajo.
            </p>
            <Link
              href="/categoria/empleos-y-practicas"
              className="mt-4 inline-block text-sm font-bold text-primary"
            >
              Ver todos los empleos vigentes
            </Link>
          </div>
        ) : (
          <OpportunityFeed
            key={`${info.slug}|${sp.cursor ?? ""}`}
            initialItems={feed.items}
            initialCursor={feed.nextCursor}
            filters={queryFilters}
            categorySlug="empleos-y-practicas"
            basePath={`/trabajos-en/${info.slug}`}
          />
        )}
      </section>

      <section className="border-t px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-5">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold">¿Postulas a una plaza en {info.name}?</h2>
            <p className="text-sm text-muted-foreground">
              Verifica tu sueldo líquido real o calcula tu experiencia CAS antes de enviar tu CV.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/herramientas/calculadora-sueldo-neto"
              className="rounded-full border bg-background px-4 py-2 text-xs font-bold hover:border-foreground/40"
            >
              Calculadora de sueldo neto
            </Link>
            <Link
              href="/herramientas/calculadora-experiencia-cas"
              className="rounded-full border bg-background px-4 py-2 text-xs font-bold hover:border-foreground/40"
            >
              Calculadora de experiencia CAS
            </Link>
          </div>
        </div>
        <h2 className="text-lg font-extrabold">Explorar empleos en otros departamentos</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {PERU_REGIONS.filter((r) => r.slug !== info.slug).map((r) => (
            <Link
              key={r.slug}
              href={`/trabajos-en/${r.slug}`}
              className="rounded-full border bg-card px-3.5 py-2 text-xs font-semibold transition-colors hover:border-foreground/40"
            >
              {r.remote ? "Teletrabajo" : `Empleos en ${r.name}`}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
