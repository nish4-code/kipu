"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { OpportunityCard } from "@/components/opportunity-card";
import type { FeedPage, OpportunityListItem } from "@/lib/types";

interface OpportunityFeedProps {
  initialItems: OpportunityListItem[];
  initialCursor: string | null;
  filters: Record<string, string>;
  categorySlug?: string;
  basePath: string;
}

export function OpportunityFeed({
  initialItems,
  initialCursor,
  filters,
  categorySlug,
  basePath,
}: OpportunityFeedProps) {
  const [items, setItems] = React.useState(initialItems);
  const [cursor, setCursor] = React.useState(initialCursor);
  const [loading, setLoading] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const loadingRef = React.useRef(false);
  const filterKey = new URLSearchParams(filters).toString();

  const loadMore = React.useCallback(async () => {
    if (!cursor || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const params = new URLSearchParams(filterKey);
      if (categorySlug) params.set("categoria", categorySlug);
      params.set("cursor", cursor);
      const response = await fetch(`/api/feed?${params.toString()}`);
      if (!response.ok) throw new Error("fail");
      const page = (await response.json()) as FeedPage;
      setItems((current) => {
        const known = new Set(current.map((i) => i.id));
        return [...current, ...page.items.filter((i) => !known.has(i.id))];
      });
      setCursor(page.nextCursor);
    } catch {
      setFailed(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [cursor, categorySlug, filterKey]);

  React.useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !cursor || failed) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) void loadMore();
      },
      { rootMargin: "700px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, failed, loadMore]);

  const nextHref = cursor
    ? `${basePath}?${new URLSearchParams({ ...filters, cursor }).toString()}`
    : null;

  return (
    <div className="min-w-0">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <OpportunityCard key={item.id} item={item} />
        ))}
      </div>

      {cursor && (
        <div ref={sentinelRef} className="flex min-h-24 flex-col items-center justify-center gap-3 py-8">
          {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          {!loading && (
            <button
              type="button"
              onClick={() => void loadMore()}
              className="rounded-full border bg-card px-6 py-3 text-sm font-bold active:bg-muted sm:hover:border-foreground/40"
            >
              {failed ? "Reintentar" : "Ver mas oportunidades"}
            </button>
          )}
          {nextHref && (
            <Link href={nextHref} className="sr-only" prefetch={false}>
              Siguiente pagina de resultados
            </Link>
          )}
        </div>
      )}

      {!cursor && items.length > 12 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Llegaste al final. Prueba otro rubro o una busqueda distinta.
        </p>
      )}
    </div>
  );
}
