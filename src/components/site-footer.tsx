import Link from "next/link";
import { ChannelFooterLinks } from "@/components/channel-links";

const RUBROS = [
  { href: "/categoria/empleos-y-practicas", label: "Empleos y Prácticas", cat: "empleos-y-practicas" },
  { href: "/categoria/cursos-y-becas", label: "Cursos y Becas", cat: "cursos-y-becas" },
  { href: "/categoria/programas-y-subsidios", label: "Programas y Subsidios", cat: "programas-y-subsidios" },
  { href: "/categoria/licitaciones-y-compras", label: "Licitaciones y Compras", cat: "licitaciones-y-compras" },
  { href: "/categoria/tramites-y-comunicados", label: "Trámites y Comunicados", cat: "tramites-y-comunicados" },
];

const LEGAL = [
  { href: "/herramientas", label: "Herramientas Gratuitas" },
  { href: "/guardados", label: "Mis Guardados" },
  { href: "/guias", label: "Guías y Blog" },
  { href: "/sobre-nosotros", label: "Acerca de" },
  { href: "/politica-de-privacidad", label: "Política de Privacidad" },
  { href: "/terminos-y-condiciones", label: "Aviso Legal y Términos de Uso" },
  { href: "/contacto", label: "Contacto" },
];

export function SiteFooter() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Kipu Perú";
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t bg-card print:hidden">
      <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary font-heading text-xl font-extrabold text-primary-foreground">
                K
              </span>
              <span className="font-heading text-xl font-extrabold">{siteName}</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Medio informativo independiente que resume convocatorias públicas, becas, cursos
              gratuitos, programas sociales, licitaciones y trámites del Perú. No pertenece ni está
              afiliado a ninguna entidad del Estado; valida siempre las bases en el enlace oficial.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-base font-bold">Rubros</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {RUBROS.map((item) => (
                <li key={item.href} data-cat={item.cat}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-2.5 text-muted-foreground hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-base font-bold">Institucional</h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {LEGAL.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted-foreground hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>
              {year} {siteName}. Información referencial basada en fuentes públicas.
            </p>
            <p>Hecho en Perú.</p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-foreground/80">Alertas diarias en canales oficiales</p>
            <ChannelFooterLinks className="text-xs" />
          </div>
        </div>
      </div>
    </footer>
  );
}
