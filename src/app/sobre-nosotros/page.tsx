import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Sobre Nosotros",
  description:
    "Conoce el propósito editorial de nuestro portal informativo independiente sobre convocatorias, becas, subsidios y trámites en el Perú.",
  alternates: { canonical: "/sobre-nosotros" },
};

export default function AboutPage() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Kipu Perú";

  return (
    <div className="max-w-[72ch] space-y-6 px-4 py-10 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">Sobre Nosotros</h1>
      <p className="leading-relaxed text-muted-foreground">
        {siteName} es un medio digital informativo e independiente nacido con el objetivo de
        simplificar el acceso a la información pública en el Perú. Recopilamos convocatorias
        laborales, cursos gratuitos, becas, programas sociales, licitaciones y comunicados
        oficiales, sintetizando sus requisitos, beneficios y cronogramas en fichas claras y rápidas
        de leer.
      </p>

      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="space-y-1 text-sm">
            <h2 className="font-semibold">Declaración de independencia</h2>
            <p className="leading-relaxed text-muted-foreground">
              Este sitio web no representa, no pertenece ni mantiene afiliación alguna con el
              Gobierno del Perú, SERVIR, PRONABEC, MIDIS, OSCE, RENIEC, SUNAT ni con ninguna otra
              entidad estatal. Toda postulación, inscripción o trámite se realiza exclusivamente en
              los portales oficiales enlazados al final de cada publicación.
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Nuestro proceso editorial</h2>
        <p className="leading-relaxed text-muted-foreground">
          Cada ficha publicada pasa por una revisión estructurada para destacar fechas límite,
          ubicación, modalidad, pasos de participación y preguntas frecuentes. Cuando una
          convocatoria supera su fecha límite, actualizamos su estado a finalizado para evitar
          confusiones y sugerimos alternativas vigentes del mismo rubro.
        </p>
      </section>
    </div>
  );
}
