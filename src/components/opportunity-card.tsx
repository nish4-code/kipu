import Link from "next/link";
import { ArrowUpRight, Building2, CalendarClock, MapPin, Wallet } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { SaveButton } from "@/components/save-button";
import { formatSalaryRange } from "@/lib/filters";
import { cleanDisplayTitle, cleanEntityLabel, deadlineLabel, shortContractLabel } from "@/lib/format";
import { opportunityHref } from "@/lib/routes";
import type { OpportunityListItem } from "@/lib/types";

interface OpportunityCardProps {
  item: OpportunityListItem;
  className?: string;
  priority?: boolean;
}

export function OpportunityCard({ item, className = "" }: OpportunityCardProps) {
  const isExpired = item.status === "expired";
  const label = deadlineLabel(item.deadline_at, isExpired);
  const href = opportunityHref(item.category_slug, item.slug);
  const isJob =
    item.source_key === "empleos_peru" ||
    item.source_key === "servir_talento" ||
    item.category_slug === "empleos-y-practicas";
  const displayTitle = cleanDisplayTitle(item.title);
  const displayEntity = cleanEntityLabel(item.entity_short_name ?? item.entity_name);
  const displayContract = shortContractLabel(item.contract_type);

  if (isJob) {
    const rawSalary = formatSalaryRange(
      item.salary_min,
      item.salary_max,
      item.salary_disclosed,
      item.salary_note
    );
    const benefitHasAmount = Boolean(
      item.benefit_summary && /(?:s\/|pen|\$|\d{3,})/i.test(item.benefit_summary)
    );
    const hasSalary = item.salary_disclosed || benefitHasAmount;
    const salary =
      item.salary_disclosed
        ? rawSalary
        : benefitHasAmount && item.benefit_summary
          ? item.benefit_summary
          : rawSalary;
    const place = item.department_name ?? item.location;

    return (
      <Link
        href={href}
        data-cat={item.category_slug}
        className={`group flex h-full min-w-0 flex-col rounded-2xl border bg-card transition-colors active:bg-muted sm:hover:border-foreground/30 ${className}`}
      >
        <div className="flex items-start gap-3 p-4 pb-0">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1">
            {item.company_logo_url ? (
              <img
                src={item.company_logo_url}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain"
              />
            ) : (
              <CategoryIcon name={item.category_icon} className="h-5 w-5 text-(--c-ink)" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-foreground">{displayEntity}</p>
            {item.sector_name && (
              <p className="truncate text-xs text-muted-foreground">{item.sector_name}</p>
            )}
          </div>
          <SaveButton
            compact
            item={{
              slug: item.slug,
              category_slug: item.category_slug,
              category_name: item.category_name,
              title: displayTitle,
              entity_name: displayEntity,
              location: place,
              benefit_summary: salary,
              deadline_at: item.deadline_at,
            }}
          />
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-4">
          <h3 className="line-clamp-2 text-base font-extrabold leading-snug">{displayTitle}</h3>

          <p
            className={`text-sm font-bold ${
              hasSalary ? "text-(--c-ink)" : "text-muted-foreground"
            }`}
          >
            {salary}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {place}
            </span>
            {displayContract && (
              <>
                <span aria-hidden="true">|</span>
                <span className="truncate">{displayContract}</span>
              </>
            )}
            {item.work_schedule && (
              <>
                <span aria-hidden="true">|</span>
                <span className="truncate">{item.work_schedule}</span>
              </>
            )}
            {item.is_remote && (
              <>
                <span aria-hidden="true">|</span>
                <span className="font-semibold text-foreground">Teletrabajo</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t px-4 py-3 text-xs">
          <span
            className={`font-semibold ${
              isExpired ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {label}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-foreground">
            Ver aviso
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    );
  }

  const isTender = item.category_slug === "licitaciones-y-compras";
  const highlightText = isTender
    ? item.salary_disclosed && item.salary_min
      ? `Presupuesto: S/ ${Number(item.salary_min).toLocaleString("es-PE", { maximumFractionDigits: 2 })}`
      : "Valor referencial en bases SEACE"
    : item.sector_name ?? item.category_name;

  return (
    <Link
      href={href}
      data-cat={item.category_slug}
      className={`group flex h-full min-w-0 flex-col rounded-2xl border bg-card transition-colors active:bg-muted sm:hover:border-foreground/30 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 p-4 pb-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
            <CategoryIcon name={item.category_icon} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-foreground">
              {displayEntity}
            </p>
            <p className="truncate text-xs text-muted-foreground">{item.category_name}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
              isExpired ? "bg-foreground text-background" : "bg-secondary text-foreground"
            }`}
          >
            {label}
          </span>
          <SaveButton
            compact
            item={{
              slug: item.slug,
              category_slug: item.category_slug,
              category_name: item.category_name,
              title: displayTitle,
              entity_name: displayEntity,
              location: item.department_name ?? item.location,
              benefit_summary: highlightText,
              deadline_at: item.deadline_at,
            }}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-3 text-base font-extrabold leading-snug">{displayTitle}</h3>

        <div className="mt-auto space-y-1.5 pt-2 text-xs">
          <p className="flex items-center gap-1.5 font-bold text-primary">
            <Wallet className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{highlightText}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[14rem] truncate">{item.entity_name}</span>
            </span>
            <span aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {item.department_name ?? item.location}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t px-4 py-3 text-xs">
        <span className="inline-flex items-center gap-1 font-semibold text-muted-foreground">
          <CalendarClock className="h-3.5 w-3.5" />
          {item.contract_type ?? "Fuente oficial"}
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-foreground">
          Ver ficha
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
