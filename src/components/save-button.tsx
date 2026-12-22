"use client";

import * as React from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import {
  isSavedSlug,
  subscribeSaved,
  toggleSavedItem,
  type SavedOpportunity,
} from "@/lib/saved-store";

interface SaveButtonProps {
  item: Omit<SavedOpportunity, "saved_at">;
  compact?: boolean;
}

export function SaveButton({ item, compact = false }: SaveButtonProps) {
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setSaved(isSavedSlug(item.slug));
    return subscribeSaved(() => setSaved(isSavedSlug(item.slug)));
  }, [item.slug]);

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const nowSaved = toggleSavedItem(item);
    setSaved(nowSaved);
    toast.success(nowSaved ? "Guardado en tus favoritos" : "Eliminado de tus guardados");
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={saved ? "Quitar de guardados" : "Guardar oportunidad"}
        aria-pressed={saved}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
          saved
            ? "border-primary bg-primary text-primary-foreground"
            : "bg-background text-muted-foreground hover:text-foreground"
        }`}
      >
        <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold transition-colors ${
        saved
          ? "border-primary bg-primary/10 text-primary"
          : "bg-background text-foreground hover:bg-muted"
      }`}
    >
      <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      {saved ? "Guardado en favoritos" : "Guardar para despues"}
    </button>
  );
}
