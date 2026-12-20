"use client";

import * as React from "react";
import Link from "next/link";
import { Check, ExternalLink, Lock, RefreshCw, Save, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminOpportunity {
  id: number;
  slug: string;
  title: string;
  location: string;
  benefit_summary: string;
  modality: string;
  status: "draft" | "active" | "expired" | "archived";
  closed_manually: boolean;
  official_source_url: string;
  deadline_at: string | null;
  category_name: string;
  entity_short_name: string | null;
  entity_name: string;
}

const STORAGE_KEY = "kipu_admin_token";

function toDateInput(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function addDaysIso(days: number): string {
  const target = new Date();
  target.setDate(target.getDate() + days);
  target.setHours(23, 59, 59, 0);
  return target.toISOString();
}

export function AdminPanel() {
  const [token, setToken] = React.useState("");
  const [tokenInput, setTokenInput] = React.useState("");
  const [items, setItems] = React.useState<AdminOpportunity[]>([]);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(false);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [draft, setDraft] = React.useState<{
    title: string;
    location: string;
    benefit_summary: string;
    modality: string;
    deadline_date: string;
    status: "draft" | "active" | "expired" | "archived";
  } | null>(null);

  React.useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY) ?? "";
    if (saved) setToken(saved);
  }, []);

  const fetchItems = React.useCallback(
    async (activeToken: string, search: string, status: string) => {
      if (!activeToken) return;
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "40" });
        if (search.trim()) params.set("q", search.trim());
        if (status !== "all") params.set("status", status);
        const res = await fetch(`/api/internal/opportunities/manage?${params.toString()}`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.status === 401) {
          sessionStorage.removeItem(STORAGE_KEY);
          setToken("");
          toast.error("Token inválido");
          return;
        }
        const data = (await res.json()) as { items: AdminOpportunity[] };
        setItems(data.items ?? []);
      } catch {
        toast.error("No se pudo cargar el listado");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  React.useEffect(() => {
    if (!token) return;
    const timer = setTimeout(() => {
      void fetchItems(token, query, statusFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [token, query, statusFilter, fetchItems]);

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) return;
    sessionStorage.setItem(STORAGE_KEY, cleaned);
    setToken(cleaned);
    setTokenInput("");
  };

  const quickUpdate = async (
    item: AdminOpportunity,
    patch: Record<string, unknown>,
    successMsg: string
  ) => {
    try {
      const res = await fetch("/api/internal/opportunities/manage", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: item.id, ...patch }),
      });
      if (!res.ok) {
        toast.error("No se pudo actualizar la ficha");
        return;
      }
      toast.success(successMsg);
      setEditingId(null);
      setDraft(null);
      void fetchItems(token, query, statusFilter);
    } catch {
      toast.error("Error de red al guardar");
    }
  };

  const runMaintenance = async () => {
    try {
      const res = await fetch("/api/internal/maintenance", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        toast.error("No se pudo ejecutar el mantenimiento");
        return;
      }
      const data = (await res.json()) as { newly_expired: number; newly_noindexed: number };
      toast.success(
        `Mantenimiento listo: ${data.newly_expired} cerradas, ${data.newly_noindexed} marcadas noindex`
      );
      void fetchItems(token, query, statusFilter);
    } catch {
      toast.error("Error de red en mantenimiento");
    }
  };

  if (!token) {
    return (
      <div className="max-w-md space-y-5 px-4 py-12 sm:px-6 lg:px-10">
        <div className="space-y-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="text-3xl font-extrabold">Gestión manual de fichas</h1>
          <p className="text-sm text-muted-foreground">
            Ingresa el token interno definido en INTERNAL_API_TOKEN para editar fechas, cerrar
            convocatorias o reactivar fichas.
          </p>
        </div>
        <form onSubmit={handleLogin} className="space-y-3">
          <Input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Token de acceso interno"
            required
          />
          <Button type="submit" className="w-full">
            Ingresar al panel
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">Gestión manual de convocatorias</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Edita fechas límite, extiende vigencia o marca como cerrado cualquier registro al
            instante.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/social" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Generador social
          </Link>
          <Button variant="outline" size="sm" onClick={runMaintenance}>
            <RefreshCw className="mr-1.5 h-4 w-4" />
            Actualizar vencidas
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              sessionStorage.removeItem(STORAGE_KEY);
              setToken("");
            }}
          >
            Salir
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título, entidad o slug..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "Todas" },
            { id: "active", label: "Vigentes" },
            { id: "expired", label: "Cerradas" },
            { id: "archived", label: "Archivadas" },
          ].map((tab) => (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={statusFilter === tab.id ? "default" : "outline"}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {loading && <p className="text-sm text-muted-foreground">Cargando fichas...</p>}

      <div className="space-y-3">
        {items.map((item) => {
          const isEditing = editingId === item.id && draft !== null;
          return (
            <div key={item.id} className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span
                      className={`rounded-full px-2.5 py-0.5 ${
                        item.status === "active"
                          ? "bg-primary/12 text-primary"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {item.status === "active"
                        ? "Vigente"
                        : item.status === "expired"
                          ? "Cerrado"
                          : item.status}
                    </span>
                    <span className="text-muted-foreground">{item.category_name}</span>
                    <span className="text-muted-foreground">
                      {item.entity_short_name ?? item.entity_name}
                    </span>
                    <span className="text-muted-foreground">
                      Cierre: {item.deadline_at ? item.deadline_at.slice(0, 10) : "Sin fecha"}
                    </span>
                  </div>
                  <h2 className="text-base font-bold leading-snug">{item.title}</h2>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>Ubicación: {item.location}</span>
                    <span>Beneficio: {item.benefit_summary}</span>
                    <Link
                      href={`/oportunidad/${item.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                    >
                      Ver ficha
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.status === "active" ? (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        void quickUpdate(item, { status: "expired" }, "Ficha marcada como cerrada")
                      }
                    >
                      <XCircle className="mr-1.5 h-4 w-4" />
                      Marcar cerrado
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() =>
                        void quickUpdate(item, { status: "active" }, "Ficha reactivada como vigente")
                      }
                    >
                      <Check className="mr-1.5 h-4 w-4" />
                      Reabrir
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void quickUpdate(
                        item,
                        { deadline_at: addDaysIso(7), status: "active" },
                        "Plazo extendido 7 días"
                      )
                    }
                  >
                    +7 días
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void quickUpdate(
                        item,
                        { deadline_at: addDaysIso(15), status: "active" },
                        "Plazo extendido 15 días"
                      )
                    }
                  >
                    +15 días
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                        setDraft(null);
                      } else {
                        setEditingId(item.id);
                        setDraft({
                          title: item.title,
                          location: item.location,
                          benefit_summary: item.benefit_summary,
                          modality: item.modality,
                          deadline_date: toDateInput(item.deadline_at),
                          status: item.status,
                        });
                      }
                    }}
                  >
                    {isEditing ? "Cancelar" : "Editar"}
                  </Button>
                </div>
              </div>

              {isEditing && draft && (
                <div className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-semibold text-muted-foreground">Título</label>
                    <Input
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Ubicación</label>
                    <Input
                      value={draft.location}
                      onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Beneficio</label>
                    <Input
                      value={draft.benefit_summary}
                      onChange={(e) => setDraft({ ...draft, benefit_summary: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Fecha límite (cierre)
                    </label>
                    <Input
                      type="date"
                      value={draft.deadline_date}
                      onChange={(e) => setDraft({ ...draft, deadline_date: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Button
                      size="sm"
                      onClick={() =>
                        void quickUpdate(
                          item,
                          {
                            title: draft.title,
                            location: draft.location,
                            benefit_summary: draft.benefit_summary,
                            modality: draft.modality,
                            status: draft.status,
                            deadline_at: draft.deadline_date
                              ? new Date(`${draft.deadline_date}T23:59:59-05:00`).toISOString()
                              : null,
                          },
                          "Cambios guardados"
                        )
                      }
                    >
                      <Save className="mr-1.5 h-4 w-4" />
                      Guardar cambios
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
