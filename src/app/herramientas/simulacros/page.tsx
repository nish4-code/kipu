import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { QuizRunner } from "@/components/quiz-runner";

export const metadata: Metadata = {
  title: "Simulacros Gratuitos MTC, SERVIR CAS y Beca 18",
  description:
    "Practica gratis con simulacros interactivos de Reglas de Transito MTC, Gestion Publica SERVIR y Razonamiento Beca 18 con explicacion al instante.",
  alternates: { canonical: "/herramientas/simulacros" },
};

export default function QuizzesPage() {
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
          <h1 className="text-3xl font-extrabold sm:text-5xl">Simulacros gratuitos interactivos</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Elige un tema, responde las preguntas y recibe la explicacion inmediata de cada
            respuesta correcta.
          </p>
        </div>
      </section>
      <section className="px-4 py-8 sm:px-6 lg:px-10">
        <QuizRunner />
      </section>
    </div>
  );
}
