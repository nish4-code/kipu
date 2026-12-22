"use client";

import * as React from "react";
import { CheckSquare, Square } from "lucide-react";

interface InteractiveChecklistProps {
  slug: string;
  title: string;
  items: string[];
}

export function InteractiveChecklist({ slug, title, items }: InteractiveChecklistProps) {
  const storageKey = `kipu_check_${slug}`;
  const [checked, setChecked] = React.useState<number[]>([]);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setChecked(parsed as number[]);
      }
    } catch {
      return;
    }
  }, [storageKey]);

  const toggle = (index: number) => {
    setChecked((prev) => {
      const next = prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        return next;
      }
      return next;
    });
  };

  const pct = items.length > 0 ? Math.round((checked.length / items.length) * 100) : 0;

  return (
    <section className="rounded-2xl bg-secondary p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <span className="text-xs font-bold text-muted-foreground">
          {checked.length} de {items.length} listos ({pct}%)
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-background">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="mt-4 grid gap-2.5 text-sm md:grid-cols-2">
        {items.map((text, index) => {
          const isDone = checked.includes(index);
          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => toggle(index)}
                aria-pressed={isDone}
                className={`flex w-full items-start gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-background/60 ${
                  isDone ? "text-muted-foreground line-through" : "text-foreground"
                }`}
              >
                {isDone ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <span>{text}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
