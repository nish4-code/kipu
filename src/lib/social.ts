import {
  SITE_HOST,
  SITE_URL,
  TELEGRAM_CHANNEL_URL,
  WHATSAPP_CHANNEL_URL,
} from "@/lib/constants";

export interface SocialOpportunity {
  id: number;
  slug: string;
  title: string;
  location: string;
  department_name: string | null;
  modality: string;
  contract_type: string | null;
  benefit_summary: string;
  salary_min: number | null;
  salary_max: number | null;
  salary_period: string | null;
  salary_disclosed: boolean;
  salary_note: string | null;
  deadline_at: string | null;
  published_at: string | null;
  category_slug: string;
  category_name: string;
  entity_name: string;
  official_source_url: string | null;
  official_source_label: string | null;
  requirements: string[];
  application_steps: string[];
  editorial_intro: string;
  open_positions: number | null;
  education_level: string | null;
  is_remote: boolean;
}

export interface SocialFacetOption {
  value: string;
  count: number;
}

export interface SocialFacets {
  departments: SocialFacetOption[];
  total: number;
}

export type SocialSort = "recientes" | "cierre" | "salario";
export type SocialFormat = "story" | "square";
export type SocialNetwork = "facebook" | "instagram" | "tiktok";

export const SOCIAL_SORTS: { value: SocialSort; label: string }[] = [
  { value: "recientes", label: "Más recientes" },
  { value: "cierre", label: "Cierran pronto" },
  { value: "salario", label: "Mejor salario" },
];

const PERIOD_LABELS: Record<string, string> = {
  mes: "al mes",
  mensual: "al mes",
  hora: "por hora",
  dia: "por día",
  día: "por día",
  semana: "por semana",
  anio: "al año",
  año: "al año",
};

const GENERIC_BENEFITS = new Set([
  "",
  "segun bases oficiales",
  "según bases oficiales",
  "segun cronograma",
  "según cronograma",
  "salario no publicado",
  "informacion en bases oficiales",
  "información en bases oficiales",
]);

const CATEGORY_TO_SECTION: Record<string, string> = {
  "empleos-y-practicas": "trabajos",
  "cursos-y-becas": "becas",
  "programas-y-subsidios": "subsidios",
  "licitaciones-y-compras": "licitaciones",
  "tramites-y-comunicados": "tramites",
};

const CATEGORY_EMOJI: Record<string, string> = {
  "empleos-y-practicas": "💼",
  "cursos-y-becas": "🎓",
  "programas-y-subsidios": "🤝",
  "licitaciones-y-compras": "🏗️",
  "tramites-y-comunicados": "📋",
};

const CATEGORY_HASHTAGS: Record<string, string> = {
  "empleos-y-practicas":
    "#empleoPeru #trabajoPeru #convocatorias #Perú #oportunidades #CAS #empleos",
  "cursos-y-becas": "#becas #cursos #convocatorias #Perú #oportunidades #educación",
  "programas-y-subsidios":
    "#programasSociales #subsidios #convocatorias #Perú #oportunidades",
  "licitaciones-y-compras":
    "#licitaciones #comprasPúblicas #SEACE #Perú #convocatorias",
  "tramites-y-comunicados":
    "#trámites #atenciónCiudadana #convocatorias #Perú #oportunidades",
};

export const CATEGORY_COLORS: Record<string, string> = {
  "empleos-y-practicas": "#2f6bff",
  "cursos-y-becas": "#8a4dff",
  "programas-y-subsidios": "#12a05c",
  "licitaciones-y-compras": "#e8760f",
  "tramites-y-comunicados": "#0e9aa8",
};

export function cleanText(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(value: string, limit: number): string {
  const cleaned = cleanText(value);
  if (cleaned.length <= limit) return cleaned;
  const cut = cleaned.slice(0, limit - 1).trimEnd();
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > limit * 0.55 ? cut.slice(0, lastSpace) : cut}…`;
}

function money(value: number): string {
  return `S/ ${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function formatSocialSalary(item: SocialOpportunity): string {
  const minimum = item.salary_min ?? null;
  const maximum = item.salary_max ?? null;
  const rawPeriod = cleanText(item.salary_period).toLowerCase();
  const period = PERIOD_LABELS[rawPeriod] ?? "al mes";

  if (minimum !== null || maximum !== null) {
    if (minimum !== null && maximum !== null) {
      if (minimum === maximum) return `${money(minimum)} ${period}`.trim();
      return `${money(minimum)} a ${maximum.toLocaleString("en-US", {
        maximumFractionDigits: 0,
      })} ${period}`.trim();
    }
    if (minimum !== null) return `Desde ${money(minimum)} ${period}`.trim();
    return `Hasta ${money(maximum ?? 0)} ${period}`.trim();
  }

  const benefit = cleanText(item.benefit_summary).replace(/\.00\b/g, "");
  const note = cleanText(item.salary_note);
  const isJob = item.category_slug === "empleos-y-practicas";

  if (!isJob) {
    if (benefit && !GENERIC_BENEFITS.has(benefit.toLowerCase())) return benefit;
    if (note && !GENERIC_BENEFITS.has(note.toLowerCase())) return note;
    return "Según bases oficiales";
  }

  if (benefit && /S\//i.test(benefit)) return benefit;
  if (benefit && !GENERIC_BENEFITS.has(benefit.toLowerCase())) return benefit;
  if (note && !/no publicado/i.test(note) && !GENERIC_BENEFITS.has(note.toLowerCase())) {
    return note;
  }
  return "Salario no publicado";
}

export function formatSocialDeadline(deadline: string | null): string {
  if (!deadline) return "Según cronograma";
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return "Según cronograma";
  const parts = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("day")}/${get("month")}/${get("year")}`;
}

export function formatSocialLocation(item: SocialOpportunity): string {
  const parts: string[] = [];
  for (const candidate of [item.location, item.department_name, item.modality]) {
    const cleaned = cleanText(candidate);
    if (cleaned && !parts.includes(cleaned)) parts.push(cleaned);
  }
  return parts.join(" · ") || "Perú";
}

export function categoryEmoji(item: SocialOpportunity): string {
  return CATEGORY_EMOJI[item.category_slug] ?? "🚨";
}

export function categoryHashtags(item: SocialOpportunity): string {
  return (
    CATEGORY_HASHTAGS[item.category_slug] ??
    "#convocatorias #Perú #oportunidades #empleoPeru"
  );
}

export function categoryColor(item: SocialOpportunity): string {
  return CATEGORY_COLORS[item.category_slug] ?? "#c8102e";
}

export function opportunitySocialUrl(item: SocialOpportunity, network: SocialNetwork): string {
  const section = CATEGORY_TO_SECTION[item.category_slug] ?? "oportunidad";
  return `${SITE_URL}/${section}/${item.slug}?utm_source=${network}&utm_medium=social`;
}

function summaryText(item: SocialOpportunity, limit = 360): string {
  const intro = cleanText(item.editorial_intro);
  if (!intro) return "";
  const first = cleanText(String(item.editorial_intro ?? "").split(/\n\s*\n/)[0]);
  return truncateText(first || intro, limit);
}

function filteredRequirements(item: SocialOpportunity, limit = 4): string[] {
  const values = Array.isArray(item.requirements) ? item.requirements : [];
  const cleaned: string[] = [];
  for (const value of values) {
    const text = cleanText(value);
    if (!text) continue;
    const lowered = text.toLowerCase();
    if (lowered.startsWith("funciones:") || lowered.includes("nos encontramos en la búsqueda")) {
      continue;
    }
    cleaned.push(truncateText(text, 140));
  }
  return Array.from(new Set(cleaned)).slice(0, limit);
}

function stepsList(item: SocialOpportunity, limit = 3): string[] {
  const values = Array.isArray(item.application_steps) ? item.application_steps : [];
  const cleaned = values.map((value) => truncateText(cleanText(value), 140)).filter(Boolean);
  return Array.from(new Set(cleaned)).slice(0, limit);
}

function jobDetails(item: SocialOpportunity): string[] {
  const details: string[] = [];
  const contract = cleanText(item.contract_type);
  if (contract) details.push(`Contrato: ${contract}`);
  if (typeof item.open_positions === "number" && item.open_positions > 0) {
    details.push(`Vacantes: ${item.open_positions}`);
  }
  const education = cleanText(item.education_level);
  if (education) details.push(`Nivel educativo: ${education}`);
  return details;
}

function singleDetailsBlock(item: SocialOpportunity, includeSteps = true): string[] {
  const lines: string[] = [];
  const entity = cleanText(item.entity_name);
  if (entity) lines.push(`🏢 ${entity}`);
  lines.push(`📍 ${formatSocialLocation(item)}`);
  lines.push(`💰 ${formatSocialSalary(item)}`);
  lines.push(`📅 Cierre: ${formatSocialDeadline(item.deadline_at)}`);
  lines.push(...jobDetails(item).map((detail) => `📋 ${detail}`));

  const summary = summaryText(item);
  if (summary) lines.push("", summary);

  const requirements = filteredRequirements(item, 4);
  if (requirements.length > 0) {
    lines.push("", "✅ Requisitos:");
    lines.push(...requirements.map((requirement) => `• ${requirement}`));
  }

  if (includeSteps) {
    const steps = stepsList(item, 3);
    if (steps.length > 0) {
      lines.push("", "📝 Cómo postular:");
      lines.push(...steps.map((step, index) => `${index + 1}. ${step}`));
    }
  }
  return lines;
}

function facebookPost(items: SocialOpportunity[]): string {
  if (items.length === 1) {
    const item = items[0];
    return [
      `${categoryEmoji(item)} ${item.title}`,
      "",
      ...singleDetailsBlock(item),
      "",
      "🔗 Encuentra el enlace oficial de postulación en el primer comentario.",
      "",
      categoryHashtags(item),
    ].join("\n");
  }

  const lines = ["📌 Convocatorias destacadas de hoy", ""];
  items.forEach((item, index) => {
    lines.push(`• ${item.title}`);
    lines.push(`  📍 ${formatSocialLocation(item)}`);
    lines.push(`  💰 ${formatSocialSalary(item)}`);
    lines.push(`  📅 Cierre: ${formatSocialDeadline(item.deadline_at)}`);
    if (index < items.length - 1) lines.push("");
  });
  lines.push(
    "",
    "Las bases completas y enlaces oficiales están en el primer comentario.",
    "",
    "#empleoPeru #convocatorias #trabajoPeru #Perú #oportunidades"
  );
  return lines.join("\n");
}

function facebookComment(items: SocialOpportunity[]): string {
  if (items.length === 1) {
    const item = items[0];
    const lines = [
      "🔗 Información completa y enlace de postulación:",
      item.title,
      opportunitySocialUrl(item, "facebook"),
    ];
    const sourceUrl = cleanText(item.official_source_url);
    if (sourceUrl) {
      const label = cleanText(item.official_source_label) || "Fuente oficial";
      lines.push("", `🏛️ ${label}: ${sourceUrl}`);
    }
    lines.push(
      "",
      "📲 Recibe alertas diarias en nuestros canales oficiales:",
      `WhatsApp: ${WHATSAPP_CHANNEL_URL}`,
      `Telegram: ${TELEGRAM_CHANNEL_URL}`
    );
    return lines.join("\n");
  }

  const lines = ["🔗 Enlaces oficiales de las convocatorias:", ""];
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.title}`);
    lines.push(opportunitySocialUrl(item, "facebook"));
    lines.push("");
  });
  lines.push(
    "📲 Recibe alertas diarias en nuestros canales oficiales:",
    `WhatsApp: ${WHATSAPP_CHANNEL_URL}`,
    `Telegram: ${TELEGRAM_CHANNEL_URL}`
  );
  return lines.join("\n");
}

function instagramCopy(items: SocialOpportunity[]): string {
  if (items.length === 1) {
    const item = items[0];
    return [
      `${categoryEmoji(item)} ${item.title}`,
      "",
      ...singleDetailsBlock(item),
      "",
      `👉 Revisa las bases y postula desde el link en la bio: ${SITE_HOST}`,
      "📲 Alertas diarias en WhatsApp y Telegram",
      "💬 Comenta EMPLEO y te ayudamos a ubicar la convocatoria.",
      "",
      categoryHashtags(item),
    ].join("\n");
  }

  const lines = [`🚨 ${items.length} convocatorias destacadas en Perú`, ""];
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.title}`);
    lines.push(
      `📍 ${formatSocialLocation(item)} · 💰 ${formatSocialSalary(item)} · 📅 Cierre ${formatSocialDeadline(
        item.deadline_at
      )}`
    );
    if (index < items.length - 1) lines.push("");
  });
  lines.push(
    "",
    `👉 Revisa los enlaces en la bio: ${SITE_HOST}`,
    "📲 Recibe alertas diarias en nuestros canales de WhatsApp y Telegram desde la bio.",
    "💬 Comenta EMPLEO y te ayudamos a ubicar la convocatoria.",
    "",
    "#empleoPeru #convocatorias #trabajoPeru #Perú #oportunidades #CAS #becas #empleos"
  );
  return lines.join("\n");
}

function tiktokCopy(items: SocialOpportunity[]): string {
  const first = items[0];
  if (items.length === 1) {
    const lines = [
      `${categoryEmoji(first)} ${first.title}`,
      `🏢 ${first.entity_name}`,
      `📍 ${formatSocialLocation(first)}`,
      `💰 ${formatSocialSalary(first)} · 📅 Cierre ${formatSocialDeadline(first.deadline_at)}`,
    ];
    const details = jobDetails(first);
    if (details.length > 0) lines.push(`📋 ${details.slice(0, 2).join(" · ")}`);
    for (const requirement of filteredRequirements(first, 2)) {
      lines.push(`✅ ${requirement}`);
    }
    lines.push(
      "",
      `👉 Entra a ${SITE_HOST}`,
      "📲 Alertas diarias en WhatsApp y Telegram",
      "",
      categoryHashtags(first)
    );
    return lines.join("\n");
  }

  return [
    `🚨 ${items.length} vacantes nuevas en Perú`,
    `📍 ${first.location || "Perú"} · 📅 Cierre ${formatSocialDeadline(first.deadline_at)}`,
    "",
    `👉 Entra a ${SITE_HOST}`,
    "📲 Alertas diarias en WhatsApp y Telegram",
    "",
    "#empleoPeru #trabajoPeru #convocatorias #Perú #oportunidades",
  ].join("\n");
}

export function buildSocialCopies(items: SocialOpportunity[]): {
  facebook: { post: string; comment: string };
  instagram: { text: string };
  tiktok: { text: string };
} {
  return {
    facebook: {
      post: facebookPost(items),
      comment: facebookComment(items),
    },
    instagram: { text: instagramCopy(items) },
    tiktok: { text: tiktokCopy(items) },
  };
}

export function shortHook(items: SocialOpportunity[]): string {
  if (items.length === 1) {
    return items[0].category_slug === "empleos-y-practicas"
      ? "Nueva oportunidad laboral"
      : "Nueva convocatoria vigente";
  }
  return `${items.length} oportunidades para postular`;
}
