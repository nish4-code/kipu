import { Send } from "lucide-react";

interface TelegramBannerProps {
  categoryName: string;
}

export function TelegramBanner({ categoryName }: TelegramBannerProps) {
  const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "";
  if (!telegramUrl) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="space-y-1">
        <p className="text-sm font-extrabold">
          Recibe alertas gratuitas de {categoryName} en Telegram
        </p>
        <p className="text-xs text-muted-foreground">
          Publicamos cada dia las 5 mejores convocatorias vigentes con enlace directo.
        </p>
      </div>
      <a
        href={telegramUrl}
        target="_blank"
        rel="nofollow noopener noreferrer"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background transition-opacity hover:opacity-90"
      >
        <Send className="h-3.5 w-3.5" />
        Unirme al canal
      </a>
    </div>
  );
}
