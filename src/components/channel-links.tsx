import {
  TELEGRAM_CHANNEL_URL,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { TelegramIcon, WhatsAppIcon } from "./channel-icons";

const baseLink =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function ChannelButtons({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row", className)}>
      <a
        href={WHATSAPP_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(baseLink, "bg-[#25D366] text-[#072b14] hover:bg-[#20bd5a]")}
      >
        <WhatsAppIcon className="h-4 w-4" />
        Unirse a WhatsApp
      </a>
      <a
        href={TELEGRAM_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(baseLink, "bg-[#229ED9] text-white hover:bg-[#1d8fc4]")}
      >
        <TelegramIcon className="h-4 w-4" />
        Unirse a Telegram
      </a>
    </div>
  );
}

export function ChannelFooterLinks({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm", className)}>
      <a
        href={WHATSAPP_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
        WhatsApp
      </a>
      <a
        href={TELEGRAM_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <TelegramIcon className="h-4 w-4 text-[#229ED9]" />
        Telegram
      </a>
    </div>
  );
}

export function ChannelInviteCard({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-secondary/60",
        compact ? "space-y-3 p-4" : "space-y-4 p-5 sm:p-6"
      )}
    >
      <div>
        <p className="font-heading text-base font-extrabold">
          Recibe alertas de nuevas convocatorias al instante
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Publicamos avisos diarios de empleos, becas, subsidios y licitaciones en nuestros canales
          oficiales.
        </p>
      </div>
      <ChannelButtons />
    </div>
  );
}
