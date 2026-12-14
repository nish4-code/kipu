export const SALARY_BUCKETS = [
  { value: "hasta-1500", label: "Hasta S/ 1,500", max: 1500 },
  { value: "1500-2500", label: "S/ 1,500 a 2,500", min: 1500, max: 2500 },
  { value: "2500-4000", label: "S/ 2,500 a 4,000", min: 2500, max: 4000 },
  { value: "mas-4000", label: "Mas de S/ 4,000", min: 4000 },
] as const;

export const RECENCY_OPTIONS = [
  { value: "24h", label: "Ultimas 24 horas", hours: 24 },
  { value: "7d", label: "Ultima semana", hours: 168 },
  { value: "30d", label: "Ultimos 30 dias", hours: 720 },
] as const;

export const SORT_OPTIONS = [
  { value: "recientes", label: "Mas recientes" },
  { value: "salario", label: "Mejor salario" },
  { value: "cierre", label: "Cierran pronto" },
] as const;

export type SalaryBucket = (typeof SALARY_BUCKETS)[number]["value"];
export type RecencyKey = (typeof RECENCY_OPTIONS)[number]["value"];
export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export interface FeedFilters {
  categorySlug?: string;
  query?: string;
  cursor?: string | null;
  limit?: number;
  salary?: SalaryBucket;
  department?: string;
  contract?: string;
  schedule?: string;
  education?: string;
  sector?: string;
  remote?: boolean;
  since?: RecencyKey;
  sort?: SortKey;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const SALARY_VALUES = new Set<string>(SALARY_BUCKETS.map((b) => b.value));
const RECENCY_VALUES = new Set<string>(RECENCY_OPTIONS.map((r) => r.value));
const SORT_VALUES = new Set<string>(SORT_OPTIONS.map((s) => s.value));

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function clean(value: string | string[] | undefined, max = 120): string | undefined {
  const raw = firstValue(value)?.trim();
  if (!raw) return undefined;
  return raw.slice(0, max);
}

export function parseFilters(params: RawSearchParams): FeedFilters {
  const salary = clean(params.salario, 20);
  const since = clean(params.desde, 10);
  const sort = clean(params.orden, 20);

  return {
    categorySlug: clean(params.categoria, 80),
    query: clean(params.q, 80),
    cursor: clean(params.cursor, 200) ?? null,
    salary: salary && SALARY_VALUES.has(salary) ? (salary as SalaryBucket) : undefined,
    department: clean(params.dep),
    contract: clean(params.contrato, 80),
    schedule: clean(params.jornada, 80),
    education: clean(params.educacion, 120),
    sector: clean(params.sector, 120),
    remote: firstValue(params.remoto) === "1",
    since: since && RECENCY_VALUES.has(since) ? (since as RecencyKey) : undefined,
    sort: sort && SORT_VALUES.has(sort) ? (sort as SortKey) : "recientes",
  };
}

export function toQuery(filters: FeedFilters): Record<string, string> {
  const params: Record<string, string> = {};
  if (filters.query) params.q = filters.query;
  if (filters.salary) params.salario = filters.salary;
  if (filters.department) params.dep = filters.department;
  if (filters.contract) params.contrato = filters.contract;
  if (filters.schedule) params.jornada = filters.schedule;
  if (filters.education) params.educacion = filters.education;
  if (filters.sector) params.sector = filters.sector;
  if (filters.remote) params.remoto = "1";
  if (filters.since) params.desde = filters.since;
  if (filters.sort && filters.sort !== "recientes") params.orden = filters.sort;
  return params;
}

export function countActiveFilters(filters: FeedFilters): number {
  return [
    filters.salary,
    filters.department,
    filters.contract,
    filters.schedule,
    filters.education,
    filters.sector,
    filters.remote ? "1" : undefined,
    filters.since,
    filters.sort && filters.sort !== "recientes" ? filters.sort : undefined,
  ].filter(Boolean).length;
}

export function salaryBucketRange(bucket: SalaryBucket): { min?: number; max?: number } {
  const found = SALARY_BUCKETS.find((b) => b.value === bucket);
  if (!found) return {};
  return { min: "min" in found ? found.min : undefined, max: "max" in found ? found.max : undefined };
}

export function formatSalaryRange(
  min: number | null,
  max: number | null,
  disclosed: boolean,
  note: string | null
): string {
  if (!disclosed) return note ?? "Salario no publicado";
  const low = min === null ? null : Number(min);
  const high = max === null ? null : Number(max);
  const money = (value: number) =>
    `S/ ${value.toLocaleString("es-PE", { maximumFractionDigits: 0 })}`;
  if (low !== null && high !== null) {
    if (low === high) return `${money(low)} al mes`;
    return `${money(low)} a ${high.toLocaleString("es-PE", { maximumFractionDigits: 0 })} al mes`;
  }
  if (low !== null) return `Desde ${money(low)} al mes`;
  if (high !== null) return `Hasta ${money(high)} al mes`;
  return note ?? "Salario a convenir";
}
