"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from "lucide-react";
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
  noun?: string;
}

const PREVIEW_LIMIT = 8;
const SEARCH_THRESHOLD = 10;

function buildGroups(facets: JobFacets, showJobFilters: boolean): FilterGroup[] {
  const groups: FilterGroup[] = [
    { key: "dep", title: "Ubicación", options: facets.departments, noun: "ubicaciones" },
  ];

  if (showJobFilters) {
    groups.push(
      {
        key: "salario",
        title: "Salario mensual",
        options: facets.salary.filter((option) => option.count > 0),
        noun: "rangos",
      },
      { key: "contrato", title: "Tipo de contrato", options: facets.contracts, noun: "contratos" },
      { key: "jornada", title: "Jornada", options: facets.schedules, noun: "jornadas" },
      {
        key: "educacion",
        title: "Nivel educativo",
        options: facets.educations,
        noun: "niveles",
      },
      { key: "sector", title: "Sector", options: facets.sectors, noun: "sectores" }
    );
  }

  groups.push({
    key: "desde",
    title: "Fecha de publicación",
    options: RECENCY_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: 0,
    })),
    noun: "opciones",
  });

  return groups.filter((group) => group.options.length > 0);
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function buildClearHref(filters: FeedFilters, basePath: string): string {
  const next: Record<string, string> = {};
  if (filters.query) next.q = filters.query;
  if (filters.sort && filters.sort !== "recientes") next.orden = filters.sort;
  const query = new URLSearchParams(next).toString();
  return query ? `${basePath}?${query}` : basePath;
}

function FilterSection({
  group,
  current,
  hrefFor,
  onNavigate,
}: {
  group: FilterGroup;
  current: Record<string, string>;
  hrefFor: (key: string, value: string) => string;
  onNavigate?: () => void;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const inputId = React.useId();
  const activeValue = current[group.key];
  const searchable = group.options.length > SEARCH_THRESHOLD;
  const normalizedQuery = normalize(query.trim());

  const filteredOptions = React.useMemo(() => {
    if (!normalizedQuery) return group.options;
    return group.options
      .filter((option) => normalize(option.label).includes(normalizedQuery))
      .sort((a, b) => {
        const aStarts = normalize(a.label).startsWith(normalizedQuery) ? 0 : 1;
        const bStarts = normalize(b.label).startsWith(normalizedQuery) ? 0 : 1;
        return aStarts - bStarts || b.count - a.count;
      });
  }, [group.options, normalizedQuery]);

  const visibleOptions = React.useMemo(() => {
    if (normalizedQuery) return filteredOptions;
    if (expanded) return group.options;
    const preview = group.options.slice(0, PREVIEW_LIMIT);
    if (activeValue && !preview.some((option) => option.value === activeValue)) {
      const activeOption = group.options.find((option) => option.value === activeValue);
      if (activeOption) return [...preview, activeOption];
    }
    return preview;
  }, [activeValue, expanded, filteredOptions, group.options, normalizedQuery]);

  const canExpand = !normalizedQuery && group.options.length > PREVIEW_LIMIT;

  return (
    <section className="border-b px-3 py-3 last:border-b-0">
      <div className="flex items-center justify-between gap-2 px-1 pb-1.5">
        <h3 className="text-xs font-semibold text-muted-foreground">{group.title}</h3>
        {activeValue && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
            Activo
          </span>
        )}
      </div>

      {searchable && (
        <div className="relative pb-2">
          <label htmlFor={inputId} className="sr-only">
            Buscar en {group.title.toLowerCase()}
          </label>
          <Search className="pointer-events-none absolute left-2.5 top-[18px] h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            id={inputId}
            type="text"
            inputMode="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation();
                setQuery("");
              }
            }}
            placeholder={`Buscar ${group.title.toLowerCase()}`}
            className="h-9 w-full rounded-lg border bg-background pl-8 pr-8 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-foreground/30 focus:ring-2 focus:ring-ring/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={`Limpiar búsqueda de ${group.title.toLowerCase()}`}
              className="absolute right-1.5 top-[18px] flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="space-y-0.5">
        {visibleOptions.map((option) => {
          const isActive = activeValue === option.value;
          return (
            <Link
              key={option.value}
              href={hrefFor(group.key, option.value)}
              onClick={onNavigate}
              aria-pressed={isActive}
              className={`flex min-h-9 items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-foreground font-semibold text-background"
                  : "hover:bg-muted"
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate">{option.label}</span>
                {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
              </span>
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

      {normalizedQuery && filteredOptions.length === 0 && (
        <p className="px-2 pt-2 text-xs text-muted-foreground">
          No encontramos opciones con ese texto.
        </p>
      )}

      {canExpand && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="mt-1 flex w-full items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-primary transition-colors hover:bg-muted"
        >
          {expanded
            ? "Ver menos"
            : `Ver ${group.options.length} ${group.noun ?? "opciones"}`}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      )}
    </section>
  );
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

  return (
    <div>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b bg-card/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-lg font-extrabold">Filtros</h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <Link
            href={buildClearHref(filters, basePath)}
            onClick={onNavigate}
            className="rounded-full border px-2.5 py-1 text-xs font-bold text-primary transition-colors hover:bg-muted"
          >
            Limpiar
          </Link>
        )}
      </div>

      <div className="border-t">
        {groups.map((group) => (
          <FilterSection
            key={group.key}
            group={group}
            current={current}
            hrefFor={hrefFor}
            onNavigate={onNavigate}
          />
        ))}

        <section className="px-3 py-3">
          <h3 className="px-1 pb-1.5 text-xs font-semibold text-muted-foreground">Modalidad</h3>
          <Link
            href={hrefFor("remoto", "1")}
            onClick={onNavigate}
            aria-pressed={Boolean(current.remoto)}
            className={`flex min-h-9 items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm transition-colors ${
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
            className="max-h-[86vh] overflow-y-auto rounded-t-2xl p-0 [scrollbar-width:thin]"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Filtros de búsqueda</SheetTitle>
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

      <aside
        aria-label="Filtros de búsqueda"
        className="sticky top-20 hidden max-h-[calc(100vh-6rem)] self-start overflow-y-auto rounded-2xl border bg-card lg:block [scrollbar-width:thin]"
      >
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
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted"
          >
            {entry.label}
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        );
      })}
      {entries.length > 1 && (
        <Link
          href={buildClearHref(active, basePath)}
          className="inline-flex items-center gap-1.5 rounded-full border border-dashed px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-muted"
        >
          Limpiar todo
          <X className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
