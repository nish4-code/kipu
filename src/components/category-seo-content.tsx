import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calculator, CalendarRange, FileText } from "lucide-react";
import type { CategorySeoProfile } from "@/lib/category-seo";
import { PERU_REGIONS } from "@/lib/regions";

interface CategorySeoContentProps {
  seo: CategorySeoProfile;
  categorySlug: string;
}

const PRIORITY_REGION_SLUGS = ["arequipa", "cusco", "puno", "la-libertad", "piura", "loreto"];

export function CategorySeoContent({ seo, categorySlug }: CategorySeoContentProps) {
  const priorityRegions = PERU_REGIONS.filter((r) => PRIORITY_REGION_SLUGS.includes(r.slug));
  const otherRegions = PERU_REGIONS.filter(
    (r) => r.slug !== "lima" && !PRIORITY_REGION_SLUGS.includes(r.slug)
  );

  return (
    <div className="border-t bg-card/30">
      {seo.isJobsHub && (
        <section className="space-y-8 border-b px-4 py-10 sm:px-6 lg:px-10">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Convocatorias CAS vigentes por departamento
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explora las plazas activas según tu ubicación o modalidad remota. Cada página regional
              agrupa convocatorias CAS, régimen 728 y Empleos Perú filtradas por departamento.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5 space-y-3">
              <h3 className="text-lg font-extrabold">Convocatorias CAS vigentes en Lima</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Lima concentra la mayor oferta de plazas en ministerios, organismos reguladores,
                municipalidades distritales y empresas privadas con sueldo visible.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/trabajos-en/lima"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Ver empleos en Lima
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/trabajos-en/remoto"
                  className="inline-flex items-center gap-1.5 rounded-full border bg-background px-4 py-2 text-xs font-bold hover:border-foreground/40"
                >
                  Teletrabajo en Perú
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-5 space-y-3">
              <h3 className="text-lg font-extrabold">
                Convocatorias de trabajo en Arequipa, Cusco, Puno y regiones
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Accede directo a las regiones con mayor volumen de concursos públicos en gobiernos
                regionales, redes de salud, UGEL y municipalidades provinciales.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {priorityRegions.map((region) => (
                  <Link
                    key={region.slug}
                    href={`/trabajos-en/${region.slug}`}
                    className="rounded-full border bg-background px-3.5 py-1.5 text-xs font-semibold transition-colors hover:border-foreground/40"
                  >
                    Empleos en {region.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {otherRegions.map((region) => (
              <Link
                key={region.slug}
                href={`/trabajos-en/${region.slug}`}
                className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                {region.remote ? "Remoto / Teletrabajo" : region.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {seo.isJobsHub && (
        <section className="space-y-6 border-b px-4 py-10 sm:px-6 lg:px-10">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Convocatorias del Estado por entidad y perfil profesional
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Si ya tienes claro tu perfil o el tipo de plaza que buscas, usa estos accesos directos
              para ir al grano sin revisar cientos de avisos fuera de tu carrera.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Administración y Gestión",
                query: "administrativo",
                desc: "Asistentes, analistas, especialistas administrativos y logística.",
              },
              {
                title: "Derecho y Asesoría Legal",
                query: "abogado",
                desc: "Especialistas legales, procuradurías, fiscalías y Poder Judicial.",
              },
              {
                title: "Ingeniería y Obras",
                query: "ingeniero",
                desc: "Ingeniería civil, sistemas, industrial, ambiental y supervisión.",
              },
              {
                title: "Salud y Enfermería",
                query: "enfermera",
                desc: "Plazas en hospitales, redes de salud, MINSA y EsSalud.",
              },
            ].map((area) => (
              <Link
                key={area.query}
                href={`/categoria/${categorySlug}?q=${encodeURIComponent(area.query)}`}
                className="group rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30"
              >
                <h3 className="text-base font-extrabold">{area.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{area.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                  Ver plazas abiertas
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {seo.isJobsHub && (
        <section className="space-y-6 border-b px-4 py-10 sm:px-6 lg:px-10">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Herramientas gratuitas para postular a convocatorias CAS
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Antes de enviar tu expediente, valida si cumples el tiempo de experiencia, calcula tu
              ingreso real en bolsillo y arma tu CV en PDF sin marcas de agua.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Link
              href="/herramientas/calculadora-experiencia-cas"
              className="group flex flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30"
            >
              <div className="space-y-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <CalendarRange className="h-5 w-5" />
                </span>
                <h3 className="text-base font-extrabold">
                  Calculadora de experiencia laboral CAS
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Suma tus constancias y órdenes de servicio en años, meses y días descontando
                  automáticamente fechas traslapadas según el criterio de SERVIR.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                Calcular experiencia
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/herramientas/calculadora-sueldo-neto"
              className="group flex flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30"
            >
              <div className="space-y-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <Calculator className="h-5 w-5" />
                </span>
                <h3 className="text-base font-extrabold">Calculadora de sueldo neto en Perú</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Compara cuánto te queda libre en CAS, régimen 728 o locación tras descontar AFP,
                  ONP y Renta de Quinta Categoría.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                Calcular sueldo neto
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/herramientas/generador-cv"
              className="group flex flex-col justify-between rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30"
            >
              <div className="space-y-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <FileText className="h-5 w-5" />
                </span>
                <h3 className="text-base font-extrabold">
                  Generador de CV documentado gratis en PDF
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Elige entre 4 plantillas profesionales compatibles con filtros ATS y descarga tu
                  currículum al instante desde tu navegador.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                Crear mi CV gratis
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>
      )}

      {seo.quickLinks && seo.quickLinks.length > 0 && (
        <section className="space-y-5 border-b px-4 py-9 sm:px-6 lg:px-10">
          <div className="max-w-3xl space-y-1.5">
            <h2 className="text-xl font-extrabold sm:text-2xl">{seo.quickLinksHeading}</h2>
            {seo.quickLinksIntro && (
              <p className="text-sm text-muted-foreground">{seo.quickLinksIntro}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {seo.quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/30"
              >
                <h3 className="text-base font-extrabold">{item.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                  Abrir ahora
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-8 border-b px-4 py-10 sm:px-6 lg:px-10">
        <div className="max-w-3xl space-y-3">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {seo.editorialHeading}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {seo.editorialIntro}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {seo.subSections.map((sub) => (
            <article key={sub.h3} className="space-y-3 rounded-2xl border bg-card p-6">
              <h3 className="text-lg font-extrabold leading-snug">{sub.h3}</h3>
              {sub.paragraphs.map((text) => (
                <p key={text} className="text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              ))}
              {sub.bullets && sub.bullets.length > 0 && (
                <ul className="space-y-2 pt-1 text-sm leading-relaxed text-foreground/90">
                  {sub.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        {seo.comparisonRows && seo.comparisonRows.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold sm:text-xl">{seo.comparisonHeading}</h3>
            <div className="overflow-x-auto rounded-2xl border bg-card">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b bg-muted/50 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Régimen</th>
                    <th className="px-4 py-3">Vacaciones</th>
                    <th className="px-4 py-3">Gratificación / Aguinaldo</th>
                    <th className="px-4 py-3">Seguro de salud</th>
                    <th className="px-4 py-3">Cuándo conviene</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {seo.comparisonRows.map((row) => (
                    <tr key={row.regime}>
                      <td className="px-4 py-3 font-bold">{row.regime}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.vacations}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.bonus}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.health}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-6 px-4 py-10 sm:px-6 lg:px-10">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{seo.faqHeading}</h2>
          <p className="text-sm text-muted-foreground">
            Respuestas directas a las dudas más frecuentes antes de iniciar tu postulación.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {seo.faqs.map((faq) => (
            <div key={faq.question} className="space-y-2 rounded-2xl border bg-card p-5">
              <h3 className="text-base font-extrabold leading-snug">{faq.question}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
