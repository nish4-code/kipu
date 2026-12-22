import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SalaryCalculator } from "@/components/salary-calculator";

export const metadata: Metadata = {
  title: "Calculadora de Sueldo Neto Peru (CAS, 728 y Locacion)",
  description:
    "Calcula cuanto recibiras neto al mes y al ano en Peru comparando CAS D.L. 1057, Regimen 728 y Locacion de Servicios con AFP, ONP e Impuesto a la Renta.",
  alternates: { canonical: "/herramientas/calculadora-sueldo-neto" },
};

interface PageProps {
  searchParams: Promise<{ monto?: string }>;
}

export default async function SalaryCalculatorPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const parsed = Number(sp.monto);
  const initialAmount = Number.isFinite(parsed) && parsed > 0 ? parsed : 3500;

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
            Calculadora de Sueldo Neto en Peru
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Compara al instante cuanto dinero liquido recibes en CAS, Regimen 728 y Locacion de
            Servicios descontando AFP/ONP y renta.
          </p>
        </div>
      </section>
      <section className="px-4 py-8 sm:px-6 lg:px-10">
        <SalaryCalculator initialAmount={initialAmount} />
      </section>
    </div>
  );
}
