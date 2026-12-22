import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Calculator,
  CalendarRange,
  FileText,
  GraduationCap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Herramientas Gratuitas para Postulantes en Peru",
  description:
    "Calculadora de sueldo neto CAS y 728, calculadora de experiencia laboral SERVIR, generador de CV en PDF sin marcas de agua y simulacros MTC y Beca 18.",
  alternates: { canonical: "/herramientas" },
};

const TOOLS = [
  {
    href: "/herramientas/calculadora-sueldo-neto",
    title: "Calculadora de Sueldo Neto",
    description:
      "Calcula cuanto recibes en bolsillo comparando CAS, Regimen 728 y Locacion de Servicios con AFP, ONP y renta.",
    tag: "Salarios Peru",
    icon: Calculator,
  },
  {
    href: "/herramientas/calculadora-experiencia-cas",
    title: "Calculadora de Experiencia CAS",
    description:
      "Suma tus contratos y ordenes de servicio en anos, meses y dias descontando automaticamente los dias traslapados.",
    tag: "Regla SERVIR",
    icon: CalendarRange,
  },
  {
    href: "/herramientas/generador-cv",
    title: "Generador de CV Limpio en PDF",
    description:
      "Crea un curriculum profesional ordenado para Empleos Peru y convocatorias CAS, listo para imprimir o guardar en PDF.",
    tag: "Sin marcas de agua",
    icon: FileText,
  },
  {
    href: "/herramientas/simulacros",
    title: "Simulacros Interactivos Gratuitos",
    description:
      "Practica con preguntas reales y correccion inmediata para Reglas MTC, Gestion Publica SERVIR y Beca 18.",
    tag: "Con puntaje al instante",
    icon: GraduationCap,
  },
  {
    href: "/guardados",
    title: "Mis Guardados y Comparador",
    description:
      "Guarda ofertas sin crear cuenta y compara hasta 3 convocatorias lado a lado antes de postular.",
    tag: "En tu navegador",
    icon: Bookmark,
  },
];

export default function ToolsHubPage() {
  return (
    <div className="w-full">
      <section className="border-b px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
            Herramientas gratuitas para postular mejor
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Utilidades practicas pensadas para el mercado laboral y los tramites del Peru. Todo
            funciona gratis en tu navegador, sin registros ni pagos.
          </p>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex flex-col justify-between rounded-2xl border bg-card p-6 transition-colors hover:border-foreground/30"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
                      {tool.tag}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold leading-snug">{tool.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-primary">
                  Abrir herramienta
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
