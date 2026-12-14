"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { SORT_OPTIONS, type SortKey } from "@/lib/filters";

interface SortSelectProps {
  value: SortKey;
  query: Record<string, string>;
  basePath: string;
}

export function SortSelect({ value, query, basePath }: SortSelectProps) {
  const router = useRouter();

  const onChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const next = { ...query };
    delete next.cursor;
    if (event.target.value === "recientes") {
      delete next.orden;
    } else {
      next.orden = event.target.value;
    }
    const search = new URLSearchParams(next).toString();
    router.push(search ? `${basePath}?${search}` : basePath, { scroll: false });
  };

  return (
    <label className="relative inline-flex h-10 items-center gap-2 rounded-full border bg-card pl-3 pr-8 text-sm font-semibold">
      <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
      <span className="sr-only">Ordenar resultados</span>
      <select
        value={value}
        onChange={onChange}
        className="cursor-pointer appearance-none bg-transparent pr-1 font-semibold outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 text-muted-foreground">▾</span>
    </label>
  );
}
