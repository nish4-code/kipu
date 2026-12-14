export interface RegionLanding {
  slug: string;
  name: string;
  department: string | null;
  remote?: boolean;
}

export const PERU_REGIONS: RegionLanding[] = [
  { slug: "lima", name: "Lima", department: "Lima" },
  { slug: "arequipa", name: "Arequipa", department: "Arequipa" },
  { slug: "la-libertad", name: "La Libertad", department: "La Libertad" },
  { slug: "piura", name: "Piura", department: "Piura" },
  { slug: "cusco", name: "Cusco", department: "Cusco" },
  { slug: "lambayeque", name: "Lambayeque", department: "Lambayeque" },
  { slug: "ancash", name: "Ancash", department: "Áncash" },
  { slug: "junin", name: "Junin", department: "Junín" },
  { slug: "cajamarca", name: "Cajamarca", department: "Cajamarca" },
  { slug: "callao", name: "Callao", department: "Callao" },
  { slug: "ica", name: "Ica", department: "Ica" },
  { slug: "loreto", name: "Loreto", department: "Loreto" },
  { slug: "puno", name: "Puno", department: "Puno" },
  { slug: "san-martin", name: "San Martin", department: "San Martín" },
  { slug: "tacna", name: "Tacna", department: "Tacna" },
  { slug: "ucayali", name: "Ucayali", department: "Ucayali" },
  { slug: "ayacucho", name: "Ayacucho", department: "Ayacucho" },
  { slug: "huanuco", name: "Huanuco", department: "Huánuco" },
  { slug: "apurimac", name: "Apurimac", department: "Apurímac" },
  { slug: "amazonas", name: "Amazonas", department: "Amazonas" },
  { slug: "moquegua", name: "Moquegua", department: "Moquegua" },
  { slug: "pasco", name: "Pasco", department: "Pasco" },
  { slug: "tumbes", name: "Tumbes", department: "Tumbes" },
  { slug: "huancavelica", name: "Huancavelica", department: "Huancavelica" },
  { slug: "madre-de-dios", name: "Madre de Dios", department: "Madre de Dios" },
  { slug: "remoto", name: "Teletrabajo en Peru", department: null, remote: true },
];

export function findRegionBySlug(slug: string): RegionLanding | null {
  return PERU_REGIONS.find((r) => r.slug === slug) ?? null;
}
