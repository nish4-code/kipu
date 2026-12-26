import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { InteractiveChecklist } from "@/components/interactive-checklist";
import { OpportunityCard } from "@/components/opportunity-card";
import { SaveButton } from "@/components/save-button";
import { ChannelInviteCard } from "@/components/channel-links";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cleanDisplayTitle, cleanEntityLabel, deadlineLabel, formatDate } from "@/lib/format";
import { opportunityHref } from "@/lib/routes";
import { buildBreadcrumbSchema, buildJobPostingSchema } from "@/lib/schema";
import type { Opportunity, OpportunityListItem } from "@/lib/types";

interface OpportunityDetailProps {
  item: Opportunity;
  related: OpportunityListItem[];
}

export function OpportunityDetail({ item, related }: OpportunityDetailProps) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kipu.vesla.lat";
  const isExpired =
    item.status === "expired" ||
    (item.deadline_at !== null && new Date(item.deadline_at).getTime() < Date.now());

  const introParagraphs = item.editorial_intro
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const jobPostingSchema =
    item.category_slug === "empleos-y-practicas"
      ? buildJobPostingSchema(item, siteUrl)
      : null;

  const breadcrumbSchema = buildBreadcrumbSchema(
    [
      { name: "Inicio", path: "/" },
      { name: item.category_name, path: `/categoria/${item.category_slug}` },
      { name: item.title, path: opportunityHref(item.category_slug, item.slug) },
    ],
    siteUrl
  );

  const faqSchema =
    item.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: item.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;

  const displayTitle = cleanDisplayTitle(item.title);
  const displayEntity = cleanEntityLabel(item.entity_short_name ?? item.entity_name);
  const hasRealBenefit = Boolean(
    item.benefit_summary && /(?:s\/|pen|\$|\d{3,})/i.test(item.benefit_summary)
  );
  const normalizedSummaryTable = item.summary_table.map((row) => {
    const lowLabel = row.label.toLowerCase();
    const lowVal = (row.value ?? "").toLowerCase();
    if (
      (lowLabel.includes("remuneraci") || lowLabel.includes("beneficio") || lowLabel.includes("salario")) &&
      hasRealBenefit &&
      (!row.value || lowVal.includes("no publicado"))
    ) {
      return { ...row, value: item.benefit_summary };
    }
    if (lowLabel === "empresa" || lowLabel === "entidad") {
      return { ...row, value: cleanEntityLabel(row.value) };
    }
    return row;
  });

  const facts = [
    { icon: Building2, label: "Entidad", value: displayEntity },
    { icon: MapPin, label: "Ubicación", value: item.location },
    { icon: Wallet, label: "Beneficio", value: item.benefit_summary },
    { icon: CalendarClock, label: "Fecha límite", value: formatDate(item.deadline_at) },
  ];

  const ctaClass =
    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground active:scale-[0.98]";

  return (
    <article data-cat={item.category_slug} className="w-full pb-28 lg:pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {jobPostingSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }}
        />
      )}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <header className="border-b px-4 py-6 sm:px-6 sm:py-10 lg:px-10">
        <Link
          href={`/categoria/${item.category_slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {item.category_name}
        </Link>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="text-muted-foreground">{item.category_name}</span>
              <span
                className={`rounded-full px-2.5 py-1 ${
                  isExpired ? "bg-foreground text-background" : "bg-secondary text-foreground"
                }`}
              >
                {deadlineLabel(item.deadline_at, isExpired)}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold leading-[1.1] sm:text-5xl">{displayTitle}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
              {item.meta_description}
            </p>
          </div>
          {item.image_url && (
            <div className="overflow-hidden rounded-2xl border bg-muted">
              <img
                src={item.image_url}
                alt={item.title}
                loading="eager"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          )}
        </div>
      </header>

      <div className="grid gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:px-10">
        <div className="min-w-0 space-y-10">
          {isExpired && (
            <div className="space-y-4 rounded-2xl border border-destructive/40 bg-destructive/5 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <div>
                  <h2 className="text-lg font-bold text-destructive">Este proceso ya finalizó</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Guardamos la ficha solo como referencia. Mira estas oportunidades vigentes del
                    mismo rubro:
                  </p>
                </div>
              </div>
              {related.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {related.map((rel) => (
                    <OpportunityCard key={rel.id} item={rel} />
                  ))}
                </div>
              )}
            </div>
          )}

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold">De qué trata</h2>
            <div className="max-w-3xl space-y-3 text-base leading-relaxed text-foreground/85">
              {introParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold">Requisitos clave</h2>
            <ul className="grid gap-2.5 md:grid-cols-2">
              {item.requirements.map((req, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-xl border bg-card p-4 text-sm leading-relaxed"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-(--c-ink)" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold">Cómo postular paso a paso</h2>
            <ol className="grid gap-3 md:grid-cols-2">
              {item.application_steps.map((step, index) => (
                <li key={index} className="flex items-start gap-4 rounded-xl border bg-card p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground font-heading text-sm font-extrabold text-background">
                    {index + 1}
                  </span>
                  <span className="pt-1 text-sm leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <InteractiveChecklist
            slug={item.slug}
            title={item.contextual_block_title}
            items={item.contextual_checklist}
          />

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold">Resumen en tabla</h2>
            <div className="overflow-hidden rounded-xl border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-2/5">Dato</TableHead>
                    <TableHead>Detalle</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {normalizedSummaryTable.map((row, index) => (
                    <TableRow key={`${row.label}-${index}`}>
                      <TableCell className="whitespace-normal font-bold">{row.label}</TableCell>
                      <TableCell className="whitespace-normal">{row.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          {item.faqs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-2xl font-extrabold">Preguntas frecuentes</h2>
              <Accordion className="w-full rounded-xl border bg-card px-4">
                {item.faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`faq-${index}`}>
                    <AccordionTrigger className="py-4 text-left text-sm font-bold sm:text-base">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          )}

          <div className="flex items-start gap-2.5 rounded-xl border bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Ficha informativa y editorial. No somos una entidad estatal ni intermediamos
              postulaciones. Ningún proceso oficial requiere pagos a terceros.
            </p>
          </div>

          {!isExpired && related.length > 0 && (
            <section className="space-y-4 border-t pt-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-2xl font-extrabold">
                  Otras oportunidades en {item.category_name}
                </h2>
                <Link
                  href={`/categoria/${item.category_slug}`}
                  className="text-sm font-bold text-primary hover:underline"
                >
                  Ver todas
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {related.map((rel) => (
                  <OpportunityCard key={rel.id} item={rel} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-4 rounded-2xl border bg-card p-5">
            <h2 className="font-heading text-lg font-bold">Datos clave</h2>
            <dl className="space-y-4">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-start gap-3">
                  <fact.icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-muted-foreground">{fact.label}</dt>
                    <dd className="text-sm font-semibold leading-snug">{fact.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <a
              href={item.official_source_url}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className={ctaClass}
            >
              {item.official_source_label}
              <ExternalLink className="h-4 w-4" />
            </a>
            <SaveButton
              item={{
                slug: item.slug,
                category_slug: item.category_slug,
                category_name: item.category_name,
                title: item.title,
                entity_name: item.entity_name,
                location: item.department_name ?? item.location,
                benefit_summary: item.benefit_summary,
                deadline_at: item.deadline_at,
              }}
            />
            {item.category_slug === "empleos-y-practicas" && (
              <Link
                href={`/herramientas/calculadora-sueldo-neto${
                  item.salary_min || item.salary_max
                    ? `?monto=${Math.round(Number(item.salary_max ?? item.salary_min))}`
                    : ""
                }`}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-xs font-bold text-foreground hover:bg-muted"
              >
                <Calculator className="h-4 w-4" />
                Calcular sueldo neto
              </Link>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground">
              Confirma cronograma y anexos en {item.entity_name}.
            </p>
          </div>
          {!isExpired && <ChannelInviteCard compact />}
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-[4.4rem] z-30 px-4 lg:hidden">
        <a
          href={item.official_source_url}
          target="_blank"
          rel="nofollow noopener noreferrer"
          className={`${ctaClass} shadow-xl shadow-black/25`}
        >
          {item.official_source_label}
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}
