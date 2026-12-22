"use client";

import * as React from "react";
import { CalendarRange, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Period {
  id: number;
  label: string;
  start: string;
  end: string;
}

function toDayIndex(iso: string): number | null {
  if (!iso) return null;
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
}

function formatYmd(totalDays: number): { years: number; months: number; days: number } {
  const years = Math.floor(totalDays / 365);
  const remAfterYears = totalDays % 365;
  const months = Math.floor(remAfterYears / 30);
  const days = remAfterYears % 30;
  return { years, months, days };
}

export function ExperienceCalculator() {
  const [periods, setPeriods] = React.useState<Period[]>([
    { id: 1, label: "Contrato CAS 1", start: "2023-03-01", end: "2024-06-30" },
    { id: 2, label: "Orden de servicio / Contrato 2", start: "2024-05-01", end: "2025-12-31" },
  ]);

  const addPeriod = () => {
    setPeriods((prev) => [
      ...prev,
      { id: Date.now(), label: `Experiencia ${prev.length + 1}`, start: "", end: "" },
    ]);
  };

  const updatePeriod = (id: number, field: keyof Period, value: string) => {
    setPeriods((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const removePeriod = (id: number) => {
    setPeriods((prev) => prev.filter((p) => p.id !== id));
  };

  const validIntervals: [number, number][] = [];
  let rawDays = 0;

  for (const period of periods) {
    const s = toDayIndex(period.start);
    const e = toDayIndex(period.end);
    if (s !== null && e !== null && e >= s) {
      validIntervals.push([s, e]);
      rawDays += e - s + 1;
    }
  }

  validIntervals.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const interval of validIntervals) {
    if (merged.length === 0 || interval[0] > merged[merged.length - 1][1] + 1) {
      merged.push([...interval]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], interval[1]);
    }
  }

  const effectiveDays = merged.reduce((sum, [s, e]) => sum + (e - s + 1), 0);
  const overlappedDays = Math.max(0, rawDays - effectiveDays);
  const result = formatYmd(effectiveDays);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-xs font-bold text-muted-foreground">Experiencia valida (regla SERVIR)</p>
          <p className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            {result.years}a {result.months}m {result.days}d
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {effectiveDays.toLocaleString("es-PE")} dias efectivos sin traslapes.
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <p className="text-xs font-bold text-muted-foreground">Dias traslapados descontados</p>
          <p className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {overlappedDays.toLocaleString("es-PE")} dias
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Fechas paralelas en dos entidades solo se cuentan una vez.
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <p className="text-xs font-bold text-muted-foreground">Periodos ingresados</p>
          <p className="mt-2 text-2xl font-extrabold sm:text-3xl">{validIntervals.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Recuerda contar desde la fecha de tu constancia de egresado.
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <CalendarRange className="h-5 w-5 text-primary" />
            Tus contratos y certificados
          </h2>
          <Button type="button" size="sm" onClick={addPeriod}>
            <Plus className="mr-1.5 h-4 w-4" />
            Agregar periodo
          </Button>
        </div>

        <div className="space-y-3">
          {periods.map((period) => (
            <div
              key={period.id}
              className="grid grid-cols-1 gap-3 rounded-xl border bg-background p-3 sm:grid-cols-[1.5fr_1fr_1fr_auto] sm:items-end"
            >
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Entidad o puesto
                </label>
                <Input
                  value={period.label}
                  onChange={(e) => updatePeriod(period.id, "label", e.target.value)}
                  placeholder="Ej. Analista - MINSA"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Fecha inicio</label>
                <Input
                  type="date"
                  value={period.start}
                  onChange={(e) => updatePeriod(period.id, "start", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Fecha fin</label>
                <Input
                  type="date"
                  value={period.end}
                  onChange={(e) => updatePeriod(period.id, "end", e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Eliminar periodo"
                onClick={() => removePeriod(period.id)}
              >
                <Trash2 className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
