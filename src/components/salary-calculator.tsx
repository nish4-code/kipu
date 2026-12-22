"use client";

import * as React from "react";
import { Calculator } from "lucide-react";
import { Input } from "@/components/ui/input";

type Regime = "cas" | "728" | "locacion";
type Pension = "afp" | "onp";

const UIT = 5350;

function calc5taAnnualTax(grossAnnual: number): number {
  const taxable = Math.max(0, grossAnnual - 7 * UIT);
  if (taxable <= 0) return 0;

  const brackets: [number, number][] = [
    [5 * UIT, 0.08],
    [15 * UIT, 0.14],
    [15 * UIT, 0.17],
    [10 * UIT, 0.2],
    [Number.POSITIVE_INFINITY, 0.3],
  ];

  let remaining = taxable;
  let tax = 0;
  for (const [size, rate] of brackets) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, size);
    tax += chunk * rate;
    remaining -= chunk;
  }
  return tax;
}

function computeRegime(gross: number, regime: Regime, pension: Pension, hasSuspension: boolean) {
  const safeGross = Math.max(0, gross);
  if (regime === "locacion") {
    const retention = !hasSuspension && safeGross > 1500 ? safeGross * 0.08 : 0;
    const monthlyNet = safeGross - retention;
    return {
      pensionDiscount: 0,
      monthlyTax: retention,
      monthlyNet,
      annualBonuses: 0,
      annualCts: 0,
      annualTotalNet: monthlyNet * 12,
    };
  }

  const pensionRate = pension === "onp" ? 0.13 : 0.1197;
  const pensionDiscount = safeGross * pensionRate;

  if (regime === "cas") {
    const annualAguinaldo = 600;
    const annualGross = safeGross * 12 + annualAguinaldo;
    const monthlyTax = calc5taAnnualTax(annualGross) / 12;
    const monthlyNet = Math.max(0, safeGross - pensionDiscount - monthlyTax);
    return {
      pensionDiscount,
      monthlyTax,
      monthlyNet,
      annualBonuses: annualAguinaldo,
      annualCts: 0,
      annualTotalNet: monthlyNet * 12 + annualAguinaldo,
    };
  }

  const annualGrat = safeGross * 2 * 1.09;
  const annualCts = safeGross * (1 + 1 / 6);
  const annualGrossForTax = safeGross * 14;
  const monthlyTax = calc5taAnnualTax(annualGrossForTax) / 12;
  const monthlyNet = Math.max(0, safeGross - pensionDiscount - monthlyTax);
  return {
    pensionDiscount,
    monthlyTax,
    monthlyNet,
    annualBonuses: annualGrat,
    annualCts,
    annualTotalNet: monthlyNet * 12 + annualGrat + annualCts,
  };
}

function soles(amount: number): string {
  return `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function SalaryCalculator({ initialAmount = 3500 }: { initialAmount?: number }) {
  const [gross, setGross] = React.useState(String(initialAmount));
  const [regime, setRegime] = React.useState<Regime>("cas");
  const [pension, setPension] = React.useState<Pension>("afp");
  const [hasSuspension, setHasSuspension] = React.useState(false);

  const numericGross = Number(gross.replace(/,/g, "")) || 0;
  const current = computeRegime(numericGross, regime, pension, hasSuspension);
  const casComp = computeRegime(numericGross, "cas", pension, false);
  const r728Comp = computeRegime(numericGross, "728", pension, false);
  const locComp = computeRegime(numericGross, "locacion", pension, hasSuspension);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="space-y-5 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-extrabold">Datos del sueldo</h2>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="gross-salary" className="text-xs font-bold text-muted-foreground">
              Sueldo bruto mensual (S/)
            </label>
            <Input
              id="gross-salary"
              type="number"
              min={0}
              step={50}
              value={gross}
              onChange={(e) => setGross(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-muted-foreground">Regimen laboral</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "cas", label: "CAS" },
                { id: "728", label: "728" },
                { id: "locacion", label: "Locacion" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRegime(option.id as Regime)}
                  className={`h-10 rounded-xl border text-xs font-bold transition-colors ${
                    regime === option.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background hover:bg-muted"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {regime !== "locacion" ? (
            <div className="space-y-2">
              <p className="text-xs font-bold text-muted-foreground">Sistema de pensiones</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "afp", label: "AFP (~11.97%)" },
                  { id: "onp", label: "ONP (13%)" },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPension(option.id as Pension)}
                    className={`h-10 rounded-xl border text-xs font-bold transition-colors ${
                      pension === option.id
                        ? "border-foreground bg-foreground text-background"
                        : "bg-background hover:bg-muted"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-background p-3 text-xs">
              <span className="font-semibold">Cuento con suspension de 4ta categoria</span>
              <input
                type="checkbox"
                checked={hasSuspension}
                onChange={(e) => setHasSuspension(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
            </label>
          )}
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5">
              <p className="text-xs font-bold text-muted-foreground">Sueldo neto mensual estimado</p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {soles(current.monthlyNet)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Monto aproximado que recibes en tu cuenta cada mes.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <p className="text-xs font-bold text-muted-foreground">Ingreso neto anual total</p>
              <p className="mt-2 text-3xl font-extrabold">{soles(current.annualTotalNet)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Incluye 12 sueldos netos, aguinaldo/gratificaciones y CTS segun regimen.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <h3 className="text-base font-extrabold">Desglose mensual</h3>
            <dl className="mt-3 divide-y text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Sueldo bruto mensual</dt>
                <dd className="font-bold">{soles(numericGross)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Descuento pension ({pension.toUpperCase()})</dt>
                <dd className="font-semibold text-destructive">
                  - {soles(current.pensionDiscount)}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">
                  {regime === "locacion"
                    ? "Retencion 4ta categoria (8%)"
                    : "Impuesto a la Renta 5ta categoria (est.)"}
                </dt>
                <dd className="font-semibold text-destructive">- {soles(current.monthlyTax)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">Aguinaldo / Gratificaciones anuales</dt>
                <dd className="font-semibold">+ {soles(current.annualBonuses)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted-foreground">CTS anual estimada</dt>
                <dd className="font-semibold">+ {soles(current.annualCts)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border bg-card p-5">
        <h3 className="text-base font-extrabold">
          Comparativa rapida para {soles(numericGross)} brutos
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="py-2 pr-4">Regimen</th>
                <th className="px-3 py-2">Neto mensual</th>
                <th className="px-3 py-2">Bonos / Grati</th>
                <th className="px-3 py-2">CTS anual</th>
                <th className="px-3 py-2">Total neto anual</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[
                { name: "CAS (D.L. 1057)", data: casComp },
                { name: "Regimen 728 / Planilla", data: r728Comp },
                { name: "Locacion de Servicios", data: locComp },
              ].map((row) => (
                <tr key={row.name}>
                  <td className="py-3 pr-4 font-bold">{row.name}</td>
                  <td className="px-3 py-3 font-semibold text-primary">
                    {soles(row.data.monthlyNet)}
                  </td>
                  <td className="px-3 py-3">{soles(row.data.annualBonuses)}</td>
                  <td className="px-3 py-3">{soles(row.data.annualCts)}</td>
                  <td className="px-3 py-3 font-extrabold">{soles(row.data.annualTotalNet)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Calculo referencial basado en UIT S/ {UIT.toLocaleString("es-PE")} y tasa promedio de AFP
          por flujo. No reemplaza la liquidacion oficial de recursos humanos.
        </p>
      </section>
    </div>
  );
}
