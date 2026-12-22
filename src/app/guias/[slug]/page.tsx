import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, List, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/format";
import { guideCoverImage } from "@/lib/guide-covers";
import { getGuideBySlug, getPublishedGuides } from "@/lib/queries";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

interface GuideDetailProps {
  params: Promise<{ slug: string }>;
}

function headingId(text: string, index: number): string {
  const clean = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return clean || `seccion-${index}`;
}

export async function generateMetadata({ params }: GuideDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) {
    return { title: "Guía no encontrada" };
  }
  const cover = guideCoverImage(guide.image_url, guide.category_slug, guide.slug);
  return {
    title: guide.title,
    description: guide.meta_description,
    alternates: { canonical: `/guias/${guide.slug}` },
    openGraph: { images: [cover] },
  };
}

export default async function GuideDetailPage({ params }: GuideDetailProps) {
  const { slug } = await params;
  const [guide, allGuides] = await Promise.all([
    getGuideBySlug(slug),
    getPublishedGuides(8),
  ]);
  if (!guide) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Kipu Perú";
  const cover = guideCoverImage(guide.image_url, guide.category_slug, guide.slug);

  const articleSchema = buildArticleSchema({ ...guide, image_url: cover }, siteUrl, siteName);
  const breadcrumbSchema = buildBreadcrumbSchema(
    [
      { name: "Inicio", path: "/" },
      { name: "Guías", path: "/guias" },
      { name: guide.title, path: `/guias/${guide.slug}` },
    ],
    siteUrl
  );

  const blocks = guide.content_markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const toc = blocks
    .map((block, index) => {
      if (!block.startsWith("## ")) return null;
      const text = block.replace(/^##\s+/, "");
      return { id: headingId(text, index), text };
    })
    .filter((entry): entry is { id: string; text: string } => entry !== null);

  const relatedGuides = allGuides.filter((g) => g.slug !== guide.slug).slice(0, 4);

  return (
    <article className="w-full pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <header className="border-b px-4 py-6 sm:px-6 sm:py-10 lg:px-10">
        <Link
          href="/guias"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Blog y guías prácticas
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-12">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
              {guide.category_name && (
                <span className="rounded-full bg-secondary px-3 py-1 text-foreground">
                  {guide.category_name}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {guide.reading_time_minutes} min de lectura
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Actualizado {formatDate(guide.updated_at)}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold leading-[1.1] sm:text-5xl">{guide.title}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {guide.excerpt}
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border bg-muted">
            <Image
              src={cover}
              alt={guide.title}
              width={1200}
              height={750}
              sizes="(max-width: 1023px) 100vw, 45vw"
              quality={80}
              preload
              fetchPriority="high"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </header>

      <div className="grid gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-10">
        <div className="min-w-0 max-w-[74ch] space-y-5 text-[1.06rem] leading-8 text-foreground/90">
          {blocks.map((block, index) => {
            if (block.startsWith("## ")) {
              const titleText = block.replace(/^##\s+/, "");
              return (
                <h2
                  key={index}
                  id={headingId(titleText, index)}
                  className="scroll-mt-24 border-t pt-7 text-2xl font-extrabold tracking-tight first:border-t-0 first:pt-0"
                >
                  {titleText}
                </h2>
              );
            }
            if (block.startsWith("### ")) {
              return (
                <h3 key={index} className="pt-3 text-xl font-bold">
                  {block.replace(/^###\s+/, "")}
                </h3>
              );
            }
            return <p key={index}>{block}</p>;
          })}

          <div className="mt-10 flex items-start gap-3 rounded-2xl border bg-card p-5 text-sm">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="font-bold">Equipo Editorial de {siteName}</p>
              <p className="leading-relaxed text-muted-foreground">
                Esta guía informativa ha sido redactada con fines orientativos para ciudadanos en el
                Perú. Verifica siempre las bases y requisitos vigentes en los portales oficiales de
                cada entidad.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          {toc.length > 0 && (
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-heading text-base font-extrabold">
                <List className="h-4 w-4 text-primary" />
                En esta guía
              </h2>
              <nav className="mt-3 space-y-2 text-sm">
                {toc.map((entry) => (
                  <a
                    key={entry.id}
                    href={`#${entry.id}`}
                    className="block leading-snug text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {entry.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          {guide.category_slug && (
            <div className="rounded-2xl border bg-secondary p-5">
              <p className="text-xs font-bold text-muted-foreground">Convocatorias vigentes</p>
              <h2 className="mt-1 font-heading text-lg font-extrabold">
                Explora {guide.category_name}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Revisa los avisos actualizados y aplica lo aprendido en esta guía.
              </p>
              <Link
                href={`/categoria/${guide.category_slug}`}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"
              >
                Ver oportunidades
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {relatedGuides.length > 0 && (
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-heading text-base font-extrabold">
                <BookOpen className="h-4 w-4 text-primary" />
                Otras guías útiles
              </h2>
              <ul className="mt-3 space-y-3">
                {relatedGuides.map((rel) => (
                  <li key={rel.slug} className="border-b pb-3 last:border-b-0 last:pb-0">
                    <Link
                      href={`/guias/${rel.slug}`}
                      className="block text-sm font-bold leading-snug hover:text-primary"
                    >
                      {rel.title}
                    </Link>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {rel.reading_time_minutes} min de lectura
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
