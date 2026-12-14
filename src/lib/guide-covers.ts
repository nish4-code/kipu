const COVER_BY_CATEGORY: Record<string, string> = {
  "empleos-y-practicas": "/images/guides/empleos.jpg",
  "cursos-y-becas": "/images/guides/becas.jpg",
  "programas-y-subsidios": "/images/guides/subsidios.jpg",
  "licitaciones-y-compras": "/images/guides/licitaciones.jpg",
  "tramites-y-comunicados": "/images/guides/tramites.jpg",
};

export function guideCoverImage(
  imageUrl: string | null | undefined,
  categorySlug: string | null | undefined
): string {
  if (imageUrl && imageUrl.trim().length > 0) return imageUrl;
  if (categorySlug && COVER_BY_CATEGORY[categorySlug]) {
    return COVER_BY_CATEGORY[categorySlug];
  }
  return "/images/guides/empleos.jpg";
}
