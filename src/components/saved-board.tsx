"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Scale, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { opportunityHref } from "@/lib/routes";
import {
  readSaved,
  subscribeSaved,
  writeSaved,
  type SavedOpportunity,
} from "@/lib/saved-store";

export function SavedBoard() {
  const [items, setItems] = React.useState<SavedOpportunity[]>([]);
  const [selectedSlugs, setSelectedSlugs] = React.useState<string[]>([]);

  React.useEffect(() => {
    setItems(readSaved());
    return subscribeSaved(() => setItems(readSaved()));
  }, []);

  const removeItem = (slug: string) => {
    const next = items.filter((item) => item.slug !== slug);
    writeSaved(next);
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
    toast.success("Quitado de guardados");
  };

  const toggleCompare = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) {
        toast.error("Puedes comparar hasta 3 ofertas a la vez");
        return prev;
      }
      return [...prev, slug];
    });
  };

  const compared = items.filter((item) => selectedSlugs.includes(item.slug));

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center">
        <Bookmark className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-3 font-heading text-lg font-bold">No tienes ofertas guardadas todavia</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Toca el icono de marcador en cualquier empleo, beca o licitacion para guardarla en tu
          navegador y compararla antes de postular.
        </p>
        <Link
          href="/categoria/empleos-y-practicas"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          Explorar empleos vigentes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {compared.length >= 2 && (
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Scale className="h-5 w-5 text-primary" />
              Comparador rapido ({compared.length} ofertas)
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setSelectedSlugs([])}>
              Limpiar seleccion
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2.5 pr-4 text-xs font-bold text-muted-foreground">Criterio</th>
                  {compared.map((item) => (
                    <th key={item.slug} className="px-3 py-2.5 font-extrabold">
                      <Link
                        href={opportunityHref(item.category_slug, item.slug)}
                        className="line-clamp-2 hover:text-primary"
                      >
                        {item.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y text-xs sm:text-sm">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Rubro</td>
                  {compared.map((item) => (
                    <td key={item.slug} className="px-3 py-3">
                      {item.category_name}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Entidad</td>
                  {compared.map((item) => (
                    <td key={item.slug} className="px-3 py-3">
                      {item.entity_name}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">
                    Salario / Beneficio
                  </td>
                  {compared.map((item) => (
                    <td key={item.slug} className="px-3 py-3 font-bold text-primary">
                      {item.benefit_summary}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Ubicacion</td>
                  {compared.map((item) => (
                    <td key={item.slug} className="px-3 py-3">
                      {item.location}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Fecha limite</td>
                  {compared.map((item) => (
                    <td key={item.slug} className="px-3 py-3">
                      {formatDate(item.deadline_at)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Enlace</td>
                  {compared.map((item) => (
                    <td key={item.slug} className="px-3 py-3">
                      <Link
                        href={opportunityHref(item.category_slug, item.slug)}
                        className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                      >
                        Ver ficha
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const isSelected = selectedSlugs.includes(item.slug);
          return (
            <div
              key={item.slug}
              className={`flex flex-col justify-between rounded-2xl border bg-card p-5 ${
                isSelected ? "border-primary ring-1 ring-primary" : ""
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-semibold">{item.category_name}</span>
                  <span>Cierre: {formatDate(item.deadline_at)}</span>
                </div>
                <Link
                  href={opportunityHref(item.category_slug, item.slug)}
                  className="line-clamp-2 text-base font-extrabold leading-snug hover:text-primary"
                >
                  {item.title}
                </Link>
                <p className="text-sm font-bold text-primary">{item.benefit_summary}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.entity_name} | {item.location}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3">
                <Button
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => toggleCompare(item.slug)}
                >
                  <Scale className="mr-1.5 h-3.5 w-3.5" />
                  {isSelected ? "En comparador" : "Comparar"}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Eliminar guardado"
                  onClick={() => removeItem(item.slug)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
