"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { opportunityHref } from "@/lib/routes";
import type { Suggestion } from "@/lib/types";

interface SearchBoxProps {
  action: string;
  defaultValue?: string;
  categorySlug?: string;
  placeholder: string;
  submitLabel: string;
  id?: string;
}

const DEBOUNCE_MS = 280;

export function SearchBox({
  action,
  defaultValue = "",
  categorySlug,
  placeholder,
  submitLabel,
  id,
}: SearchBoxProps) {
  const router = useRouter();
  const [value, setValue] = React.useState(defaultValue);
  const [items, setItems] = React.useState<Suggestion[]>([]);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  const cacheRef = React.useRef<Map<string, Suggestion[]>>(new Map());
  const listId = React.useId();

  React.useEffect(() => {
    const term = value.trim();
    if (term.length < 2) {
      abortRef.current?.abort();
      setItems([]);
      setLoading(false);
      return;
    }

    const key = `${categorySlug ?? ""}|${term.toLowerCase()}`;
    const cached = cacheRef.current.get(key);
    if (cached) {
      setItems(cached);
      setActive(-1);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      try {
        const params = new URLSearchParams({ q: term });
        if (categorySlug) params.set("categoria", categorySlug);
        const response = await fetch(`/api/search/suggest?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("fail");
        const data = (await response.json()) as { items: Suggestion[] };
        if (cacheRef.current.size > 100) cacheRef.current.clear();
        cacheRef.current.set(key, data.items);
        setItems(data.items);
        setActive(-1);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setItems([]);
      } finally {
        if (abortRef.current === controller) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, categorySlug]);

  React.useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const submit = (term: string) => {
    setOpen(false);
    const clean = term.trim();
    router.push(clean ? `${action}?q=${encodeURIComponent(clean)}` : action);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter" && active >= 0 && items[active]) {
      event.preventDefault();
      setOpen(false);
      router.push(opportunityHref(items[active].category_slug, items[active].slug));
    }
  };

  const showPanel = open && value.trim().length >= 2 && (items.length > 0 || loading);

  return (
    <div ref={containerRef} id={id} className="relative scroll-mt-24">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(value);
        }}
        role="search"
      >
        <div className="flex items-center gap-2 rounded-2xl border bg-card p-1.5 focus-within:border-foreground/40">
          <Search className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
          <input
            name="q"
            value={value}
            autoComplete="off"
            enterKeyHint="search"
            role="combobox"
            aria-expanded={showPanel}
            aria-controls={listId}
            aria-autocomplete="list"
            placeholder={placeholder}
            onChange={(event) => {
              setValue(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className="h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted-foreground focus:outline-none"
          />
          {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />}
          {value && !loading && (
            <button
              type="button"
              aria-label="Borrar busqueda"
              onClick={() => {
                setValue("");
                setItems([]);
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground active:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground active:scale-95"
          >
            {submitLabel}
          </button>
        </div>
      </form>

      {showPanel && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border bg-card p-1.5 text-foreground shadow-xl"
        >
          {items.map((item, index) => (
            <li key={item.slug} role="option" aria-selected={index === active}>
              <a
                href={opportunityHref(item.category_slug, item.slug)}
                onClick={(event) => {
                  event.preventDefault();
                  setOpen(false);
                  router.push(opportunityHref(item.category_slug, item.slug));
                }}
                className={`block rounded-xl px-3 py-2.5 ${
                  index === active ? "bg-muted" : "active:bg-muted sm:hover:bg-muted"
                }`}
              >
                <span className="line-clamp-2 text-sm font-semibold leading-snug">{item.title}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {item.category_name}
                  {item.entity_short_name ? ` - ${item.entity_short_name}` : ""}
                </span>
              </a>
            </li>
          ))}
          {items.length === 0 && loading && (
            <li className="px-3 py-3 text-sm text-muted-foreground">Buscando...</li>
          )}
          {items.length > 0 && (
            <li>
              <button
                type="button"
                onClick={() => submit(value)}
                className="mt-1 w-full rounded-xl px-3 py-2.5 text-left text-sm font-bold text-primary active:bg-muted sm:hover:bg-muted"
              >
                Ver todos los resultados para &quot;{value.trim()}&quot;
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
