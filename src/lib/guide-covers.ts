const COVER_BY_CATEGORY: Record<string, string> = {
  "empleos-y-practicas": "/images/guides/empleos.webp",
  "cursos-y-becas": "/images/guides/becas.webp",
  "programas-y-subsidios": "/images/guides/subsidios.webp",
  "licitaciones-y-compras": "/images/guides/licitaciones.webp",
  "tramites-y-comunicados": "/images/guides/tramites.webp",
};

const REMOTE_HOSTS = new Set(["cdn.www.gob.pe", "www.gob.pe"]);

export function guideCoverImage(
  imageUrl: string | null | undefined,
  categorySlug: string | null | undefined
): string {
  const value = imageUrl?.trim();
  if (value) {
    if (value.startsWith("/")) return value;
    try {
      if (REMOTE_HOSTS.has(new URL(value).hostname)) return value;
    } catch {
      return COVER_BY_CATEGORY[categorySlug ?? ""] ?? "/images/guides/empleos.webp";
    }
  }
  if (categorySlug && COVER_BY_CATEGORY[categorySlug]) {
    return COVER_BY_CATEGORY[categorySlug];
  }
  return "/images/guides/empleos.webp";
}
