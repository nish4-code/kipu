const COVER_BY_SLUG: Record<string, string> = {
  "como-preparar-cv-documentado-convocatorias-cas-peru": "/images/guides/empleos.webp",
  "diferencias-cas-regimen-728-locacion-de-servicios-peru": "/images/guides/regimenes-laborales.webp",
  "como-postular-correctamente-talento-peru-servir": "/images/guides/talento-peru.webp",
  "guia-paso-a-paso-postular-becas-extranjero-desde-peru": "/images/guides/becas.webp",
  "guia-completa-beca-18-y-beca-permanencia-pronabec": "/images/guides/beca-18.webp",
  "requisitos-basicos-licitar-con-el-estado-peruano-rnp-seace": "/images/guides/licitaciones.webp",
  "como-consultar-programas-sociales-midis-sisfoh-peru": "/images/guides/programas-midis.webp",
  "requisitos-techo-propio-y-nuevo-credito-mivivienda-peru": "/images/guides/subsidios.webp",
  "como-tramitar-renovar-dni-electronico-reniec-peru": "/images/guides/tramites.webp",
  "guia-declaracion-jurada-anual-devolucion-impuestos-sunat": "/images/guides/impuestos-sunat.webp",
  "como-sacar-revalidar-licencia-de-conducir-mtc-peru": "/images/guides/licencia-mtc.webp",
  "como-evitar-estafas-convocatorias-laborales-bonos-estado-peru": "/images/guides/seguridad-digital.webp",
};

const COVER_BY_CATEGORY: Record<string, string> = {
  "empleos-y-practicas": "/images/guides/empleos.webp",
  "cursos-y-becas": "/images/guides/becas.webp",
  "programas-y-subsidios": "/images/guides/subsidios.webp",
  "licitaciones-y-compras": "/images/guides/licitaciones.webp",
  "tramites-y-comunicados": "/images/guides/tramites.webp",
};

export function guideCoverImage(
  imageUrl: string | null | undefined,
  categorySlug: string | null | undefined,
  guideSlug?: string | null
): string {
  if (imageUrl && imageUrl.trim().length > 0) return imageUrl;
  if (guideSlug && COVER_BY_SLUG[guideSlug]) {
    return COVER_BY_SLUG[guideSlug];
  }
  if (categorySlug && COVER_BY_CATEGORY[categorySlug]) {
    return COVER_BY_CATEGORY[categorySlug];
  }
  return "/images/guides/empleos.webp";
}
