export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://kipu.vesla.lat"
).replace(/\/$/, "");

export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

export const WHATSAPP_CHANNEL_URL = (
  process.env.NEXT_PUBLIC_WHATSAPP_URL ??
  "https://whatsapp.com/channel/0029VbENthW7j6g2OzOqdo3B"
).replace(/\/$/, "");

export const TELEGRAM_CHANNEL_URL = (
  process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "https://t.me/kipu_peru"
).replace(/\/$/, "");

export const TELEGRAM_CHANNEL_HANDLE = "@kipu_peru";
export const TELEGRAM_CHANNEL_LABEL = "Telegram @kipu_peru";
export const WHATSAPP_CHANNEL_LABEL = "Canal de WhatsApp";

export const SOCIAL_ALERT_LABEL = "Alertas en Telegram y WhatsApp";
