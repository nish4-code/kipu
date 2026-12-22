"use client";

import * as React from "react";
import {
  BarChart3,
  Eye,
  Globe,
  Lock,
  LogOut,
  Monitor,
  RefreshCw,
  Save,
  Settings,
  Shield,
  Smartphone,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface StatsPayload {
  summary: {
    views_today: number;
    unique_today: number;
    views_7d: number;
    unique_7d: number;
    views_30d: number;
    unique_30d: number;
  };
  devices: {
    mobile: number;
    desktop: number;
  };
  daily: { day: string; views: number; unique_visitors: number }[];
  topPages: { path: string; views: number }[];
  topReferrers: { referrer: string; views: number }[];
  content: {
    active_opps: number;
    published_guides: number;
  };
}

interface SiteSettingsState {
  adsense_enabled: boolean;
  adsense_auto_ads: boolean;
  adsense_client_id: string;
  adsense_slot_header: string;
  adsense_slot_in_article: string;
  adsense_slot_sidebar: string;
  ga_measurement_id: string;
}

interface AdminPanelProps {
  embedded?: boolean;
}

const EMPTY_SETTINGS: SiteSettingsState = {
  adsense_enabled: false,
  adsense_auto_ads: true,
  adsense_client_id: "",
  adsense_slot_header: "",
  adsense_slot_in_article: "",
  adsense_slot_sidebar: "",
  ga_measurement_id: "",
};

export function AdminPanel({ embedded = false }: AdminPanelProps) {
  const [authenticated, setAuthenticated] = React.useState(false);
  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const [panelOpen, setPanelOpen] = React.useState(!embedded);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [submittingLogin, setSubmittingLogin] = React.useState(false);

  const [tab, setTab] = React.useState<"stats" | "adsense">("stats");
  const [stats, setStats] = React.useState<StatsPayload | null>(null);
  const [settings, setSettings] = React.useState<SiteSettingsState>(EMPTY_SETTINGS);
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/admin/login")
      .then((res) => res.json())
      .then((data: { authenticated?: boolean }) => {
        if (!active) return;
        setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = React.useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, settingsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/settings"),
      ]);
      if (statsRes.status === 401 || settingsRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (statsRes.ok) {
        setStats((await statsRes.json()) as StatsPayload);
      }
      if (settingsRes.ok) {
        const data = (await settingsRes.json()) as { settings: SiteSettingsState };
        setSettings(data.settings);
      }
    } catch {
      toast.error("No se pudieron cargar las estadisticas");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!authenticated || !panelOpen) return;
    void loadDashboard();
  }, [authenticated, panelOpen, loadDashboard]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmittingLogin(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Credenciales incorrectas");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      toast.success("Acceso concedido");
    } catch {
      toast.error("Error de conexion");
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setStats(null);
    if (embedded) setPanelOpen(false);
    toast.success("Sesion cerrada");
  };

  const handleSaveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        toast.error("Sesion expirada");
        return;
      }
      if (!res.ok) {
        toast.error("No se pudo guardar la configuracion");
        return;
      }
      toast.success(
        settings.adsense_enabled
          ? "Configuracion guardada y anuncios habilitados"
          : "Configuracion guardada (anuncios deshabilitados)"
      );
    } catch {
      toast.error("Error de red al guardar");
    } finally {
      setSaving(false);
    }
  };

  if (embedded && !panelOpen) {
    return (
      <div className="flex items-center justify-end">
        <Button
          type="button"
          variant={authenticated ? "default" : "outline"}
          size="sm"
          onClick={() => setPanelOpen(true)}
          className="rounded-full"
        >
          <Shield className="mr-1.5 h-4 w-4" />
          {authenticated ? "Panel de estadisticas" : "Admin"}
        </Button>
      </div>
    );
  }

  if (checkingAuth) {
    return null;
  }

  if (!authenticated) {
    return (
      <div
        className={
          embedded
            ? "rounded-2xl border bg-card p-5 sm:p-6"
            : "max-w-md space-y-5 px-4 py-12 sm:px-6 lg:px-10"
        }
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary">
              <Lock className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Panel de estadisticas y AdSense
            </h2>
            <p className="text-sm text-muted-foreground">
              Inicia sesion para ver el trafico del portal y configurar Google AdSense.
            </p>
          </div>
          {embedded && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setPanelOpen(false)}>
              Ocultar
            </Button>
          )}
        </div>

        <form onSubmit={handleLogin} className="mt-4 grid gap-3 sm:max-w-md">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electronico"
            autoComplete="username"
            required
          />
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contrasena"
            autoComplete="current-password"
            required
          />
          <Button type="submit" disabled={submittingLogin} className="w-full sm:w-auto">
            {submittingLogin ? "Verificando..." : "Ingresar"}
          </Button>
        </form>
      </div>
    );
  }

  const totalDeviceViews = (stats?.devices.mobile ?? 0) + (stats?.devices.desktop ?? 0);
  const mobilePct =
    totalDeviceViews > 0 ? Math.round(((stats?.devices.mobile ?? 0) / totalDeviceViews) * 100) : 0;
  const maxDaily = Math.max(1, ...(stats?.daily.map((d) => d.views) ?? [1]));

  return (
    <div
      className={
        embedded
          ? "space-y-6 rounded-2xl border bg-card p-4 sm:p-6"
          : "w-full space-y-6 px-4 py-8 sm:px-6 lg:px-10"
      }
    >
      <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold">Estadisticas y Google AdSense</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitorea visitas reales, paginas mas vistas y controla tus anuncios de AdSense.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={tab === "stats" ? "default" : "outline"}
            onClick={() => setTab("stats")}
          >
            <BarChart3 className="mr-1.5 h-4 w-4" />
            Estadisticas
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === "adsense" ? "default" : "outline"}
            onClick={() => setTab("adsense")}
          >
            <Settings className="mr-1.5 h-4 w-4" />
            AdSense ({settings.adsense_enabled ? "Activo" : "Inactivo"})
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void loadDashboard()}>
            <RefreshCw className="mr-1.5 h-4 w-4" />
            Actualizar
          </Button>
          {embedded && (
            <Button type="button" size="sm" variant="secondary" onClick={() => setPanelOpen(false)}>
              Ocultar
            </Button>
          )}
          <Button type="button" size="sm" variant="ghost" onClick={() => void handleLogout()}>
            <LogOut className="mr-1.5 h-4 w-4" />
            Salir
          </Button>
        </div>
      </div>

      {loading && !stats && <p className="text-sm text-muted-foreground">Cargando datos...</p>}

      {tab === "stats" && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border bg-background p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>Visitas hoy</span>
                <Eye className="h-4 w-4" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                {stats.summary.views_today.toLocaleString("es-PE")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.summary.unique_today.toLocaleString("es-PE")} visitantes unicos hoy
              </p>
            </div>

            <div className="rounded-xl border bg-background p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>Ultimos 7 dias</span>
                <Users className="h-4 w-4" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                {stats.summary.views_7d.toLocaleString("es-PE")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.summary.unique_7d.toLocaleString("es-PE")} visitantes unicos
              </p>
            </div>

            <div className="rounded-xl border bg-background p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>Ultimos 30 dias</span>
                <Globe className="h-4 w-4" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">
                {stats.summary.views_30d.toLocaleString("es-PE")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.content.active_opps.toLocaleString("es-PE")} avisos vigentes y{" "}
                {stats.content.published_guides} guias
              </p>
            </div>

            <div className="rounded-xl border bg-background p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>Dispositivos (30d)</span>
                <Smartphone className="h-4 w-4" />
              </div>
              <p className="mt-2 text-3xl font-extrabold">{mobilePct}% movil</p>
              <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <Monitor className="h-3.5 w-3.5" />
                {100 - mobilePct}% escritorio ({totalDeviceViews.toLocaleString("es-PE")} visitas)
              </p>
            </div>
          </div>

          <div className="rounded-xl border bg-background p-4 sm:p-5">
            <h3 className="text-sm font-extrabold">Visitas por dia (ultimos 14 dias)</h3>
            <div className="mt-4 grid h-40 grid-cols-14 items-end gap-1.5 sm:gap-2">
              {stats.daily.map((d) => {
                const heightPct = Math.max(4, Math.round((d.views / maxDaily) * 100));
                return (
                  <div key={d.day} className="flex h-full flex-col items-center justify-end gap-1">
                    <span className="text-[10px] font-semibold text-muted-foreground">
                      {d.views > 0 ? d.views : ""}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-primary/85 transition-all"
                      style={{ height: `${heightPct}%` }}
                      title={`${d.day}: ${d.views} visitas (${d.unique_visitors} unicos)`}
                    />
                    <span className="text-[10px] text-muted-foreground">{d.day.slice(0, 2)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border bg-background p-4 sm:p-5">
              <h3 className="text-sm font-extrabold">Paginas mas visitadas (30 dias)</h3>
              {stats.topPages.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  Aun no hay visitas registradas. Navega por el sitio para ver el trafico en vivo.
                </p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs">
                  {stats.topPages.map((row) => (
                    <li
                      key={row.path}
                      className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate font-medium">{row.path}</span>
                      <span className="shrink-0 font-bold tabular-nums">{row.views}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border bg-background p-4 sm:p-5">
              <h3 className="text-sm font-extrabold">Fuentes de trafico (30 dias)</h3>
              {stats.topReferrers.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  Sin datos de origen todavia.
                </p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs">
                  {stats.topReferrers.map((row) => (
                    <li
                      key={row.referrer}
                      className="flex items-center justify-between gap-3 border-b pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate font-medium">{row.referrer}</span>
                      <span className="shrink-0 font-bold tabular-nums">{row.views}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "adsense" && (
        <form onSubmit={handleSaveSettings} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border bg-background p-4">
              <div>
                <p className="text-sm font-bold">Habilitar anuncios de AdSense</p>
                <p className="text-xs text-muted-foreground">
                  Apagalo mientras Google revisa tu dominio; prendelo cuando te aprueben.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.adsense_enabled}
                onChange={(e) =>
                  setSettings({ ...settings, adsense_enabled: e.target.checked })
                }
                className="h-5 w-5 accent-primary"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border bg-background p-4">
              <div>
                <p className="text-sm font-bold">Anuncios automaticos (Auto Ads)</p>
                <p className="text-xs text-muted-foreground">
                  Inyecta el script global de AdSense en todas las paginas publicas.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.adsense_auto_ads}
                onChange={(e) =>
                  setSettings({ ...settings, adsense_auto_ads: e.target.checked })
                }
                className="h-5 w-5 accent-primary"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">
                AdSense Publisher / Client ID
              </label>
              <Input
                value={settings.adsense_client_id}
                onChange={(e) =>
                  setSettings({ ...settings, adsense_client_id: e.target.value })
                }
                placeholder="ca-pub-0000000000000000"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">
                Google Analytics 4 ID (opcional)
              </label>
              <Input
                value={settings.ga_measurement_id}
                onChange={(e) =>
                  setSettings({ ...settings, ga_measurement_id: e.target.value })
                }
                placeholder="G-XXXXXXXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">
                Slot ID - Banner Superior
              </label>
              <Input
                value={settings.adsense_slot_header}
                onChange={(e) =>
                  setSettings({ ...settings, adsense_slot_header: e.target.value })
                }
                placeholder="1234567890"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">
                Slot ID - En Ficha / Articulo
              </label>
              <Input
                value={settings.adsense_slot_in_article}
                onChange={(e) =>
                  setSettings({ ...settings, adsense_slot_in_article: e.target.value })
                }
                placeholder="2345678901"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-muted-foreground">
                Slot ID - Barra Lateral
              </label>
              <Input
                value={settings.adsense_slot_sidebar}
                onChange={(e) =>
                  setSettings({ ...settings, adsense_slot_sidebar: e.target.value })
                }
                placeholder="3456789012"
              />
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            <Save className="mr-1.5 h-4 w-4" />
            {saving ? "Guardando..." : "Guardar configuracion"}
          </Button>
        </form>
      )}
    </div>
  );
}
