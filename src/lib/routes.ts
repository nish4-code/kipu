const CATEGORY_TO_SECTION: Record<string, string> = {
  "empleos-y-practicas": "trabajos",
  "cursos-y-becas": "becas",
  "programas-y-subsidios": "subsidios",
  "licitaciones-y-compras": "licitaciones",
  "tramites-y-comunicados": "tramites",
};

const SECTION_TO_CATEGORY: Record<string, string> = {
  trabajos: "empleos-y-practicas",
  becas: "cursos-y-becas",
  subsidios: "programas-y-subsidios",
  licitaciones: "licitaciones-y-compras",
  tramites: "tramites-y-comunicados",
};

export const VALID_SECTIONS = Object.keys(SECTION_TO_CATEGORY);

export function sectionForCategory(categorySlug: string): string {
  return CATEGORY_TO_SECTION[categorySlug] ?? "oportunidad";
}

export function categoryForSection(section: string): string | null {
  return SECTION_TO_CATEGORY[section] ?? null;
}

export function opportunityHref(categorySlug: string, slug: string): string {
  return `/${sectionForCategory(categorySlug)}/${slug}`;
}
