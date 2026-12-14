"use client";

import * as React from "react";
import Link from "next/link";
import { Check, SlidersHorizontal, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  RECENCY_OPTIONS,
  countActiveFilters,
  toQuery,
  type FeedFilters,
} from "@/lib/filters";
import type { FacetOption, JobFacets } from "@/lib/types";

interface JobFiltersProps {
  facets: JobFacets;
  active: FeedFilters;
  basePath: string;
}

interface FilterGroup {
  key: string;
  title: string;
  options: FacetOption[];
  scroll?: boolean;
}

function buildGroups(facets: JobFacets, showJobFilters: boolean): FilterGroup[] {
  const groups: FilterGroup[] = [
    { key: "dep", title: "Ubicacion", options: facets.departments, scroll: true },
  ];

  if (showJobFilters) {
    groups.push(
      {
        key: "salario",
        title: "Salario mensual",
        options: facets.salary.filter((option) => option.count > 0),
      },
      { key: "contrato", title: "Tipo de contrato", options: facets.contracts },
      { key: "jornada", title: "Jornada", options: facets.schedules },
      { key: "educacion", title: "Nivel educativo", options: facets.educations, scroll: true },
      { key: "sector", title: "Sector", options: facets.sectors, scroll: true }
    );
  }

  groups.push({
    key: "desde",
    title: "Fecha de publicacion",
    options: RECENCY_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: 0,
    })),
  });

  return groups;
}

function FilterPanel({
  groups,
  filters,
  basePath,
  onNavigate,
}: {
  groups: FilterGroup[];
  filters: FeedFilters;
  basePath: string;
  onNavigate?: () => void;
}) {
  const current = toQuery(filters);
  const activeCount = countActiveFilters(filters);

  const hrefFor = (key: string, value: string) => {
    const next = { ...current };
    if (next[key] === value) {
      delete next[key];
    } else {
      next[key] = value;
    }
    const query = new URLSearchParams(next).toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  const clearHref = () => {
    const next: Record<string, string> = {};
    if (filters.query) next.q = filters.query;
    if (filters.sort && filters.sort !== "recientes") next.orden = filters.sort;
    const query = new URLSearchParams(next).toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <h2 className="font-heading text-lg font-extrabold">Filtros</h2>
        {activeCount > 0 && (
          <Link
            href={clearHref()}
            onClick={onNavigate}
            className="text-xs font-bold text-primary"
          >
            Limpiar
          </Link>
        )}
      </div>

      <div className="border-t">
        {groups.map((group) => (
          <section key={group.key} className="border-b px-3 py-3 last:border-b-0">
            <h3 className="px-1 pb-1.5 text-xs font-semibold text-muted-foreground">
              {group.title}
            </h3>
            <div className={group.scroll ? "lg:max-h-52 lg:overflow-y-auto lg:pr-1" : ""}>
              {group.options.map((option) => {
                const isActive = current[group.key] === option.value;
                return (
                  <Link
                    key={option.value}
                    href={hrefFor(group.key, option.value)}
                    onClick={onNavigate}
                    aria-pressed={isActive}
                    className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                      isActive
                        ? "bg-foreground font-semibold text-background"
                        : "hover:bg-muted"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {option.count > 0 && (
                      <span
                        className={`shrink-0 text-[11px] tabular-nums ${
                          isActive ? "text-background/70" : "text-muted-foreground"
                        }`}
                      >
                        {option.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        <section className="px-3 py-3">
          <h3 className="px-1 pb-1.5 text-xs font-semibold text-muted-foreground">Modalidad</h3>
          <Link
            href={hrefFor("remoto", "1")}
            onClick={onNavigate}
            aria-pressed={Boolean(current.remoto)}
            className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
              current.remoto
                ? "bg-foreground font-semibold text-background"
                : "hover:bg-muted"
            }`}
          >
            <span>Solo teletrabajo</span>
            {current.remoto && <Check className="h-4 w-4 shrink-0" />}
          </Link>
        </section>
      </div>
    </div>
  );
}

export function JobFilters({ facets, active, basePath }: JobFiltersProps) {
  const [open, setOpen] = React.useState(false);
  const showJobFilters = facets.salary.some((option) => option.count > 0);
  const groups = buildGroups(facets, showJobFilters);
  const activeCount = countActiveFilters(active);

  return (
    <>
      <div className="sticky top-14 z-30 -mx-4 border-b bg-background/95 px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="inline-flex h-10 items-center gap-2 rounded-full border bg-card px-4 text-sm font-bold shadow-xs">
            <SlidersHorizontal className="h-4 w-4" />
            Filtros
            {activeCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">
                {activeCount}
              </span>
            )}
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="max-h-[86vh] overflow-y-auto rounded-t-2xl p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Filtros de busqueda</SheetTitle>
            </SheetHeader>
            <FilterPanel
              groups={groups}
              filters={active}
              basePath={basePath}
              onNavigate={() => setOpen(false)}
            />
          </SheetContent>
        </Sheet>
      </div>

      <aside className="sticky top-20 hidden max-h-[calc(100vh-6rem)] self-start overflow-y-auto rounded-2xl border bg-card lg:block">
        <FilterPanel groups={groups} filters={active} basePath={basePath} />
      </aside>
    </>
  );
}

export function ActiveFilterChips({
  facets,
  active,
  basePath,
}: JobFiltersProps) {
  const current = toQuery(active);

  const entries: { key: string; label: string }[] = [];
  if (active.department) entries.push({ key: "dep", label: active.department });
  if (active.salary) {
    const option = facets.salary.find((item) => item.value === active.salary);
    entries.push({ key: "salario", label: option?.label ?? active.salary });
  }
  if (active.contract) entries.push({ key: "contrato", label: active.contract });
  if (active.schedule) entries.push({ key: "jornada", label: active.schedule });
  if (active.education) entries.push({ key: "educacion", label: active.education });
  if (active.sector) entries.push({ key: "sector", label: active.sector });
  if (active.since) {
    const option = RECENCY_OPTIONS.find((item) => item.value === active.since);
    entries.push({ key: "desde", label: option?.label ?? active.since });
  }
  if (active.remote) entries.push({ key: "remoto", label: "Solo teletrabajo" });

  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {entries.map((entry) => {
        const next = { ...current };
        delete next[entry.key];
        const query = new URLSearchParams(next).toString();
        return (
          <Link
            key={entry.key}
            href={query ? `${basePath}?${query}` : basePath}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-semibold"
          >
            {entry.label}
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        );
      })}
    </div>
  );
}
