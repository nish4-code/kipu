import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CvGenerator } from "@/components/cv-generator";

export const metadata: Metadata = {
  title: "Generador Gratuito de CV en PDF (Formato CAS y Empleos Peru)",
  description:
    "Crea y descarga tu curriculum vitae limpio en PDF sin marcas de agua ni registros, optimizado para convocatorias CAS y Empleos Peru.",
  alternates: { canonical: "/herramientas/generador-cv" },
};

export default function CvGeneratorPage() {
  return (
    <div className="w-full">
      <section className="border-b px-4 py-8 sm:px-6 sm:py-10 lg:px-10 print:hidden">
        <Link
          href="/herramientas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Todas las herramientas
        </Link>
        <div className="mt-4 max-w-3xl space-y-2">
          <h1 className="text-3xl font-extrabold sm:text-5xl">Generador de CV Limpio en PDF</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Llena tus datos y haz clic en Guardar PDF (elige Guardar como PDF en la ventana de
            impresion). Sin marcas de agua ni registros.
          </p>
        </div>
      </section>
      <section className="px-4 py-8 sm:px-6 lg:px-10 print:p-0">
        <CvGenerator />
      </section>
    </div>
  );
}
