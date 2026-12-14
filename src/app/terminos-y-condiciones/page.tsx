import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aviso Legal y Terminos de Uso",
  description:
    "Aviso legal, condiciones de uso, caracter de agregador informativo independiente y citacion de fuentes oficiales.",
  alternates: { canonical: "/terminos-y-condiciones" },
};

export default function TermsPage() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Convoca Perú";

  return (
    <div className="max-w-[72ch] space-y-6 px-4 py-10 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Aviso Legal y Terminos de Uso</h1>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Naturaleza de agregador informativo independiente</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {siteName} opera exclusivamente como un medio y agregador informativo independiente. No
          pertenecemos, no representamos ni mantenemos afiliacion con ninguna entidad del Estado
          peruano (SERVIR, MTPE, PRONABEC, MIDIS, OECE, SEACE, RENIEC, SUNAT, MTC u otras). Toda
          publicacion cita explicitamente la entidad emisora y enlaza directamente a la fuente
          oficial original para que el ciudadano verifique y realice su postulacion o tramite.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Caracter referencial de la informacion</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          El contenido editorial tiene finalidad estrictamente orientativa. Las entidades
          convocantes pueden modificar bases, ampliar plazos, corregir remuneraciones o cancelar
          procesos sin previo aviso. Recomendamos revisar siempre las bases integradas y cronogramas
          vigentes en el portal oficial enlazado al final de cada ficha.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. Ausencia de intermediacion y gratuidad</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {siteName} no recibe curriculums, expedientes, pagos ni solicitudes de postulacion. El
          acceso a nuestras fichas y guias es gratuito y no garantizamos resultados en procesos de
          seleccion, becas, licitaciones o asignacion de subsidios.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Propiedad intelectual y enlaces externos</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Las guias practicas, resumenes editoriales y estructuracion de contenido son obra original
          de este portal. Los nombres de instituciones, logotipos y documentos enlazados pertenecen
          a sus respectivas entidades oficiales.
        </p>
      </section>
    </div>
  );
}
