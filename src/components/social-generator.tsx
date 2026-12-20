"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Download,
  Lock,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  SOCIAL_SORTS,
  buildSocialCopies,
  formatSocialDeadline,
  formatSocialLocation,
  formatSocialSalary,
  type SocialFacets,
  type SocialFormat,
  type SocialNetwork,
  type SocialOpportunity,
  type SocialSort,
} from "@/lib/social";

const STORAGE_KEY = "kipu_social_token";

type Mode = "individual" | "resumen";

interface ListResponse {
  items: SocialOpportunity[];
  facets: SocialFacets;
}

function reconcileSelection(
  previous: number[],
  items: SocialOpportunity[],
  mode: Mode
): number[] {
  const available = new Set(items.map((item) => item.id));
  const kept = previous.filter((id) => available.has(id));
  if (mode === "individual") {
    return kept.length > 0 ? [kept[0]] : items[0] ? [items[0].id] : [];
  }
  if (kept.length >= 3) return kept.slice(0, 5);
  const fill = items
    .filter((item) => !kept.includes(item.id))
    .map((item) => item.id);
  return [...kept, ...fill].slice(0, 5);
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

function CopyBox({
  title,
  hint,
  text,
  onCopyToast,
}: {
  title: string;
  hint: string;
  text: string;
  onCopyToast: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      toast.success(onCopyToast);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error("No se pudo copiar el texto");
    }
  };
  return (
    <div className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b px-3 py-2.5">
        <div>
          <p className="text-sm font-bold">{title}</p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => void handleCopy()}>
          <Copy className="mr-1.5 h-3.5 w-3.5" />
          {copied ? "Copiado" : "Copiar texto"}
        </Button>
      </div>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words px-3 py-3 font-sans text-xs leading-relaxed text-foreground">
        {text}
      </pre>
    </div>
  );
}

export function SocialGenerator() {
  const [token, setToken] = React.useState("");
  const [tokenInput, setTokenInput] = React.useState("");
  const [mode, setMode] = React.useState<Mode>("individual");
  const [query, setQuery] = React.useState("");
  const [department, setDepartment] = React.useState("");
  const [sort, setSort] = React.useState<SocialSort>("recientes");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [items, setItems] = React.useState<SocialOpportunity[]>([]);
  const [facets, setFacets] = React.useState<SocialFacets>({
    departments: [],
    total: 0,
  });
  const [loading, setLoading] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
  const [format, setFormat] = React.useState<SocialFormat>("story");
  const [network, setNetwork] = React.useState<SocialNetwork>("facebook");
  const [previewUrl, setPreviewUrl] = React.useState("");
  const [previewLoading, setPreviewLoading] = React.useState(false);
  const [previewError, setPreviewError] = React.useState("");
  const [downloading, setDownloading] = React.useState(false);

  const seqRef = React.useRef(0);
  const modeRef = React.useRef<Mode>(mode);
  const pendingPresetRef = React.useRef<number | null>(null);
  const previewUrlRef = React.useRef("");

  React.useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  React.useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY) ?? "";
    if (saved) setToken(saved);
  }, []);

  const handleUnauthorized = React.useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken("");
    toast.error("Token inválido o vencido");
  }, []);

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) return;
    sessionStorage.setItem(STORAGE_KEY, cleaned);
    setToken(cleaned);
    setTokenInput("");
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    seqRef.current += 1;
    previewUrlRef.current = "";
    setPreviewUrl("");
    setToken("");
    setItems([]);
    setSelectedIds([]);
    setFacets({ departments: [], total: 0 });
    setPreviewError("");
    setLoading(false);
  };

  // Carga de convocatorias según filtros.
  React.useEffect(() => {
    if (!token) return;
    const seq = ++seqRef.current;
    const timer = window.setTimeout(
      async () => {
        setLoading(true);
        try {
          const params = new URLSearchParams({ sort, limit: "30" });
          if (query.trim()) params.set("q", query.trim());
          if (department) params.set("department", department);
          const res = await fetch(`/api/internal/social/opportunities?${params.toString()}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          });
          if (res.status === 401) {
            handleUnauthorized();
            return;
          }
          if (!res.ok) throw new Error("No se pudieron cargar las convocatorias");
          const data = (await res.json()) as ListResponse;
          if (seq !== seqRef.current) return;
          const nextItems = Array.isArray(data.items) ? data.items : [];
          const preset = pendingPresetRef.current;
          pendingPresetRef.current = null;
          setItems(nextItems);
          setFacets(
            data.facets ?? { departments: [], total: 0 }
          );
          setSelectedIds((prev) => {
            if (preset) {
              return nextItems
                .slice(0, Math.min(preset, nextItems.length))
                .map((item) => item.id);
            }
            return reconcileSelection(prev, nextItems, modeRef.current);
          });
        } catch (error) {
          if (seq !== seqRef.current) return;
          toast.error(
            error instanceof Error ? error.message : "No se pudieron cargar las convocatorias"
          );
        } finally {
          if (seq === seqRef.current) setLoading(false);
        }
      },
      query.trim() ? 250 : 0
    );
    return () => window.clearTimeout(timer);
  }, [token, query, department, sort, reloadKey, handleUnauthorized]);

  const selectedItems = React.useMemo(() => {
    const byId = new Map(items.map((item) => [item.id, item]));
    return selectedIds
      .map((id) => byId.get(id))
      .filter((item): item is SocialOpportunity => Boolean(item));
  }, [items, selectedIds]);

  const valid =
    mode === "individual"
      ? selectedItems.length === 1
      : selectedItems.length >= 3 && selectedItems.length <= 5;

  const validationMessage = React.useMemo(() => {
    if (mode === "individual") {
      return selectedItems.length === 1
        ? "Listo: 1 convocatoria seleccionada."
        : "Elige 1 convocatoria para la publicación individual.";
    }
    if (selectedItems.length >= 3 && selectedItems.length <= 5) {
      return `Listo: ${selectedItems.length} convocatorias seleccionadas.`;
    }
    return `Elige entre 3 y 5 convocatorias (llevas ${selectedItems.length}).`;
  }, [mode, selectedItems.length]);

  // Vista previa PNG generada por el Route Handler con next/og.
  React.useEffect(() => {
    const ids = selectedItems.map((item) => item.id).join(",");
    if (!valid || !ids || !token) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = "";
      }
      setPreviewUrl("");
      setPreviewLoading(false);
      setPreviewError("");
      return;
    }

    const controller = new AbortController();
    setPreviewLoading(true);
    setPreviewError("");

    (async () => {
      try {
        const params = new URLSearchParams({ ids, format });
        const res = await fetch(`/api/internal/social/card?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        if (!res.ok) {
          let message = "No se pudo generar la imagen";
          try {
            const data = (await res.json()) as { error?: string };
            if (data?.error) message = data.error;
          } catch {
            // ignorar respuesta no JSON
          }
          throw new Error(message);
        }
        const blob = await res.blob();
        if (controller.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = url;
        setPreviewUrl(url);
        setPreviewLoading(false);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
          previewUrlRef.current = "";
        }
        setPreviewUrl("");
        setPreviewLoading(false);
        setPreviewError(
          error instanceof Error ? error.message : "No se pudo generar la imagen"
        );
      }
    })();

    return () => controller.abort();
  }, [token, format, valid, selectedItems, handleUnauthorized]);

  React.useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const copies = React.useMemo(
    () => (valid ? buildSocialCopies(selectedItems) : null),
    [valid, selectedItems]
  );

  const changeMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    modeRef.current = nextMode;
    pendingPresetRef.current = null;
    setSelectedIds((prev) => reconcileSelection(prev, items, nextMode));
  };

  const toggleSelect = (id: number) => {
    if (mode === "individual") {
      setSelectedIds([id]);
      return;
    }
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((value) => value !== id));
      return;
    }
    if (selectedIds.length >= 5) {
      toast.message("Puedes elegir hasta 5 convocatorias en el resumen");
      return;
    }
    setSelectedIds([...selectedIds, id]);
  };

  const applyPreset = (count: number) => {
    setMode("resumen");
    modeRef.current = "resumen";
    if (sort !== "recientes") {
      pendingPresetRef.current = count;
      setSort("recientes");
      return;
    }
    setSelectedIds(items.slice(0, Math.min(count, items.length)).map((item) => item.id));
  };

  const downloadPng = async () => {
    if (!valid || !token) return;
    setDownloading(true);
    try {
      const ids = selectedItems.map((item) => item.id).join(",");
      const params = new URLSearchParams({ ids, format });
      const res = await fetch(`/api/internal/social/card?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        let message = "No se pudo descargar el PNG";
        try {
          const data = (await res.json()) as { error?: string };
          if (data?.error) message = data.error;
        } catch {
          // ignorar
        }
        throw new Error(message);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `kipu-${mode}-${format}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("PNG descargado");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo descargar el PNG");
    } finally {
      setDownloading(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md space-y-5 px-4 py-12 sm:px-6">
        <div className="space-y-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="text-3xl font-extrabold">Generador de imágenes para redes</h1>
          <p className="text-sm text-muted-foreground">
            Ingresa el token interno definido en INTERNAL_API_TOKEN para crear tarjetas PNG
            1080 × 1920 y 1080 × 1080 con datos reales de Kipu.
          </p>
        </div>
        <form onSubmit={handleLogin} className="space-y-3">
          <Input
            type="password"
            value={tokenInput}
            onChange={(event) => setTokenInput(event.target.value)}
            placeholder="Token de acceso interno"
            required
          />
          <Button type="submit" className="w-full">
            Ingresar al generador
          </Button>
        </form>
        <Link href="/admin" className="text-sm font-semibold text-primary hover:underline">
          Volver a gestión manual
        </Link>
      </div>
    );
  }

  const networkOptions: { value: SocialNetwork; label: string }[] = [
    { value: "facebook", label: "Facebook" },
    { value: "instagram", label: "Instagram" },
    { value: "tiktok", label: "TikTok" },
  ];

  return (
    <div className="w-full space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">Generador de imágenes para redes</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Elige 1 convocatoria o un resumen de 3 a 5, genera la tarjeta con next/og y copia
            los textos listos para Facebook, Instagram y TikTok. Sin servicios de pago.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Gestión manual
          </Link>
          <Button variant="ghost" size="sm" onClick={logout}>
            Salir
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="space-y-5">
          <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Tipo de publicación
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "individual" ? "default" : "outline"}
                  onClick={() => changeMode("individual")}
                >
                  Individual (1)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "resumen" ? "default" : "outline"}
                  onClick={() => changeMode("resumen")}
                >
                  Resumen (3–5)
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,180px)_minmax(0,170px)]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar cargo o entidad..."
                  className="h-9 pl-8"
                />
              </div>
              <select
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Filtrar por departamento o ciudad"
              >
                <option value="">Todos los departamentos</option>
                {facets.departments.map((facet) => (
                  <option key={facet.value} value={facet.value}>
                    {facet.value} ({facet.count})
                  </option>
                ))}
              </select>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SocialSort)}
                className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Ordenar convocatorias"
              >
                {SOCIAL_SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">Convocatorias</h2>
                <p className="text-xs text-muted-foreground">{validationMessage}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">
                  {selectedItems.length} seleccionada{selectedItems.length === 1 ? "" : "s"}
                </span>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-label="Recargar convocatorias"
                  onClick={() => setReloadKey((value) => value + 1)}
                >
                  <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
                </Button>
              </div>
            </div>

            {mode === "resumen" && (
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => applyPreset(3)}>
                  3 recientes
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => applyPreset(5)}>
                  5 recientes
                </Button>
              </div>
            )}

            {loading && items.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Cargando convocatorias...
              </p>
            ) : items.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No hay convocatorias vigentes con esos filtros.
              </p>
            ) : (
              <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                {items.map((item) => {
                  const order = selectedIds.indexOf(item.id);
                  const selected = order !== -1;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                        selected
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "hover:bg-muted/50"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input text-transparent"
                        )}
                      >
                        {mode === "resumen" && selected ? order + 1 : "✓"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold leading-snug">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {item.entity_name} · {item.category_name}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {formatSocialLocation(item)}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                          <span className="font-semibold">{formatSocialSalary(item)}</span>
                          <span className="text-muted-foreground">
                            Cierre: {formatSocialDeadline(item.deadline_at)}
                          </span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">Vista previa PNG</h2>
                <p className="text-xs text-muted-foreground">
                  {format === "story" ? "Vertical 1080 × 1920" : "Cuadrado 1080 × 1080"} · listo
                  para {format === "story" ? "TikTok, Reels e Historias" : "Feed de Instagram y Facebook"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={format === "story" ? "default" : "outline"}
                  onClick={() => setFormat("story")}
                >
                  1080 × 1920
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={format === "square" ? "default" : "outline"}
                  onClick={() => setFormat("square")}
                >
                  1080 × 1080
                </Button>
              </div>
            </div>

            <div className="flex min-h-[320px] items-center justify-center rounded-xl border bg-secondary/50 p-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Vista previa de la tarjeta PNG"
                  className={cn(
                    "w-auto rounded-xl shadow-md",
                    format === "story" ? "max-h-[540px] max-w-[300px]" : "max-h-[430px] max-w-[430px]"
                  )}
                />
              ) : (
                <div className="max-w-xs text-center text-sm text-muted-foreground">
                  {!valid
                    ? validationMessage
                    : previewLoading
                      ? "Generando imagen PNG..."
                      : previewError || "Selecciona convocatorias para ver la vista previa."}
                </div>
              )}
            </div>

            {previewLoading && previewUrl && (
              <p className="text-xs text-muted-foreground">Actualizando vista previa...</p>
            )}
            {previewError && previewUrl && (
              <p className="text-xs text-destructive">{previewError}</p>
            )}

            <Button
              type="button"
              className="w-full"
              disabled={!valid || downloading || previewLoading}
              onClick={() => void downloadPng()}
            >
              <Download className="mr-1.5 h-4 w-4" />
              {downloading ? "Descargando..." : "Descargar PNG"}
            </Button>
          </section>

          <section className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">Textos listos para publicar</h2>
                <p className="text-xs text-muted-foreground">
                  Descripción, requisitos, enlaces y hashtags adaptados por red social.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {networkOptions.map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    size="sm"
                    variant={network === option.value ? "default" : "outline"}
                    onClick={() => setNetwork(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {!valid || !copies ? (
              <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                {validationMessage}
              </div>
            ) : network === "facebook" ? (
              <div className="space-y-3">
                <CopyBox
                  title="Publicación de Facebook"
                  hint="Sin enlaces directos en el cuerpo para no reducir el alcance."
                  text={copies.facebook.post}
                  onCopyToast="Texto de Facebook copiado"
                />
                <CopyBox
                  title="Primer comentario"
                  hint="Enlaces reales de Kipu y fuente oficial + canales de WhatsApp y Telegram."
                  text={copies.facebook.comment}
                  onCopyToast="Comentario copiado"
                />
              </div>
            ) : network === "instagram" ? (
              <CopyBox
                title="Texto para Instagram"
                hint="Copia y pega en el pie de foto; el enlace va en la bio."
                text={copies.instagram.text}
                onCopyToast="Texto de Instagram copiado"
              />
            ) : (
              <CopyBox
                title="Texto para TikTok"
                hint="Descripción corta lista para pegar en la publicación."
                text={copies.tiktok.text}
                onCopyToast="Texto de TikTok copiado"
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
