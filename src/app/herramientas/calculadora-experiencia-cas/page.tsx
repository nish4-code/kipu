import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExperienceCalculator } from "@/components/experience-calculator";

export const metadata: Metadata = {
  title: "Calculadora de Experiencia Laboral CAS y SERVIR",
  description:
    "Suma tus contratos, adendas y ordenes de servicio en anos, meses y dias descontando traslapes automaticamente segun los criterios de SERVIR.",
  alternates: { canonical: "/herramientas/calculadora-experiencia-cas" },
};

export default function ExperienceCalculatorPage() {
  return (
    <div className="w-full">
      <section className="border-b px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <Link
          href="/herramientas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Todas las herramientas
        </Link>
        <div className="mt-4 max-w-3xl space-y-2">
          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Calculadora de Experiencia Laboral CAS
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Ingresa las fechas de tus certificados o contratos y conoce tu tiempo exacto de
            experiencia descontando periodos paralelos (traslapes).
          </p>
        </div>
      </section>
      <section className="px-4 py-8 sm:px-6 lg:px-10">
        <ExperienceCalculator />
      </section>
    </div>
  );
}
