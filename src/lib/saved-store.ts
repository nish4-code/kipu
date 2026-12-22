export interface SavedOpportunity {
  slug: string;
  category_slug: string;
  category_name: string;
  title: string;
  entity_name: string;
  location: string;
  benefit_summary: string;
  deadline_at: string | null;
  saved_at: string;
}

const STORAGE_KEY = "kipu_saved_opportunities";
const EVENT_NAME = "kipu-saved-updated";

export function readSaved(): SavedOpportunity[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedOpportunity[]) : [];
  } catch {
    return [];
  }
}

export function writeSaved(items: SavedOpportunity[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 60)));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    return;
  }
}

export function isSavedSlug(slug: string): boolean {
  return readSaved().some((item) => item.slug === slug);
}

export function toggleSavedItem(item: Omit<SavedOpportunity, "saved_at">): boolean {
  const current = readSaved();
  const exists = current.some((entry) => entry.slug === item.slug);
  if (exists) {
    writeSaved(current.filter((entry) => entry.slug !== item.slug));
    return false;
  }
  const next: SavedOpportunity = { ...item, saved_at: new Date().toISOString() };
  writeSaved([next, ...current]);
  return true;
}

export function subscribeSaved(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => callback();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}
