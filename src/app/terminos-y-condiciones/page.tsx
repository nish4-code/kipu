import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aviso Legal y Términos de Uso",
  description:
    "Aviso legal, condiciones de uso, carácter de agregador informativo independiente y citación de fuentes oficiales.",
  alternates: { canonical: "/terminos-y-condiciones" },
};

export default function TermsPage() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Kipu Perú";

  return (
    <div className="max-w-[72ch] space-y-6 px-4 py-10 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Aviso Legal y Términos de Uso</h1>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Naturaleza de agregador informativo independiente</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {siteName} opera exclusivamente como un medio y agregador informativo independiente. No
          pertenecemos, no representamos ni mantenemos afiliación con ninguna entidad del Estado
          peruano (SERVIR, MTPE, PRONABEC, MIDIS, OECE, SEACE, RENIEC, SUNAT, MTC u otras). Toda
          publicación cita explícitamente la entidad emisora y enlaza directamente a la fuente
          oficial original para que el ciudadano verifique y realice su postulación o trámite.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Carácter referencial de la información</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          El contenido editorial tiene finalidad estrictamente orientativa. Las entidades
          convocantes pueden modificar bases, ampliar plazos, corregir remuneraciones o cancelar
          procesos sin previo aviso. Recomendamos revisar siempre las bases integradas y cronogramas
          vigentes en el portal oficial enlazado al final de cada ficha.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. Ausencia de intermediación y gratuidad</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {siteName} no recibe currículums, expedientes, pagos ni solicitudes de postulación. El
          acceso a nuestras fichas y guías es gratuito y no garantizamos resultados en procesos de
          selección, becas, licitaciones o asignación de subsidios.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Propiedad intelectual y enlaces externos</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Las guías prácticas, resúmenes editoriales y estructuración de contenido son obra original
          de este portal. Los nombres de instituciones, logotipos y documentos enlazados pertenecen
          a sus respectivas entidades oficiales.
        </p>
      </section>
    </div>
  );
}
