import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description:
    "Información sobre el tratamiento de datos, uso de cookies, analítica web y publicidad de terceros en nuestro portal.",
  alternates: { canonical: "/politica-de-privacidad" },
};

export default function PrivacyPolicyPage() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Kipu Perú";
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contacto@kipu.vesla.lat";

  return (
    <div className="max-w-[72ch] space-y-6 px-4 py-10 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Política de Privacidad</h1>
      <p className="text-sm text-muted-foreground">
        En {siteName} respetamos la privacidad de nuestros lectores y cumplimos con los principios
        de transparencia sobre el uso de datos y cookies.
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">1. Datos recopilados mediante contacto</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Solo recopilamos datos personales cuando el usuario decide escribirnos de forma voluntaria
          a través del formulario de contacto (nombre, correo electrónico y mensaje). Esta
          información se utiliza exclusivamente para atender la consulta enviada y nunca se vende ni
          cede a terceros.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">2. Cookies y analítica web</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Este sitio puede emplear cookies técnicas para recordar preferencias de visualización
          (como el tema claro u oscuro) y herramientas de analítica anonimizada para medir el
          rendimiento de las páginas y mejorar la experiencia de lectura.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">3. Publicidad de terceros (Google AdSense)</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Podemos mostrar anuncios gestionados por Google AdSense y socios publicitarios
          autorizados. Google utiliza cookies para publicar anuncios basados en las visitas previas
          del usuario a este u otros sitios web. Puedes gestionar o desactivar la publicidad
          personalizada en la configuración de anuncios de Google.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">4. Contacto sobre privacidad</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Si deseas solicitar la rectificación o eliminación de una consulta enviada, escríbenos a{" "}
          {contactEmail}.
        </p>
      </section>
    </div>
  );
}
