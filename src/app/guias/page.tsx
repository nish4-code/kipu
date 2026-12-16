import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { guideCoverImage } from "@/lib/guide-covers";
import { getPublishedGuides } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog y Guías Prácticas",
  description:
    "Artículos originales paso a paso sobre convocatorias CAS, becas del Estado, licitaciones SEACE, subsidios y trámites en el Perú.",
  alternates: { canonical: "/guias" },
};

export default async function GuidesPage() {
  const guides = await getPublishedGuides(50);
  const lead = guides[0] ?? null;
  const rest = lead ? guides.slice(1) : [];

  return (
    <div className="w-full">
      <section className="border-b px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold">
            <BookOpen className="h-3.5 w-3.5" />
            Blog editorial
          </span>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
            Guías prácticas para postular y tramitar sin errores
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Artículos extensos y originales escritos para orientar tu postulación a convocatorias
            públicas, becas internacionales, programas sociales y contrataciones del Estado.
          </p>
        </div>
      </section>

      <section className="space-y-10 px-4 py-8 sm:px-6 lg:px-10">
        {!lead ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-heading text-lg font-bold">Estamos preparando las primeras guías</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Vuelve pronto para leer nuestras guías editoriales.
            </p>
          </div>
        ) : (
          <>
            <Link
              href={`/guias/${lead.slug}`}
              className="group grid overflow-hidden rounded-3xl border bg-card transition-colors sm:hover:border-foreground/30 lg:grid-cols-[1.2fr_1fr]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted lg:aspect-auto lg:h-full">
                <Image
                  src={guideCoverImage(lead.image_url, lead.category_slug)}
                  alt={lead.title}
                  fill
                  sizes="(max-width: 1023px) 100vw, 55vw"
                  quality={80}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <span className="rounded-full bg-secondary px-3 py-1 text-foreground">
                    {lead.category_name ?? "Guía destacada"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {lead.reading_time_minutes} min de lectura
                  </span>
                </div>
                <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{lead.title}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {lead.excerpt}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                  Leer artículo completo
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>

            {rest.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((guide) => (
                  <Link
                    key={guide.id}
                    href={`/guias/${guide.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors active:bg-muted sm:hover:border-foreground/30"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                      <Image
                        src={guideCoverImage(guide.image_url, guide.category_slug)}
                        alt={guide.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        quality={80}
                        loading="lazy"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <span>{guide.category_name ?? "Guía"}</span>
                        <span aria-hidden="true">|</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {guide.reading_time_minutes} min
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold leading-snug">{guide.title}</h2>
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {guide.excerpt}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-bold text-primary">
                        Leer guía
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
