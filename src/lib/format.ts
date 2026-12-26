export function formatDate(dateString: string | null): string {
  if (!dateString) return "Según cronograma";
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
}

export function daysLeft(dateString: string | null): number | null {
  if (!dateString) return null;
  const diff = new Date(dateString).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

export function deadlineLabel(dateString: string | null, expired: boolean): string {
  if (expired) return "Finalizado";
  const left = daysLeft(dateString);
  if (left === null) return "Abierto";
  if (left <= 0) return "Cierra hoy";
  if (left === 1) return "Cierra mañana";
  return `Quedan ${left} días`;
}

const UPPER_ACRONYMS = new Set([
  "CAS",
  "TI",
  "SST",
  "SSOMA",
  "ERP",
  "SAP",
  "SQL",
  "CRM",
  "RRHH",
  "SUNAT",
  "MTC",
  "MINSA",
  "MINEDU",
  "MEF",
  "MTPE",
  "MIDIS",
  "SEACE",
  "OECE",
  "SUNARP",
  "RENIEC",
  "SERVIR",
  "PRONABEC",
  "DNI",
  "RUC",
  "RNP",
  "PDF",
  "GEA",
  "COOPAC",
  "BCP",
  "BBVA",
  "S.A.C.",
  "S.A.A.",
  "S.A.",
  "S.R.L.",
  "E.I.R.L.",
]);

const LOWER_CONNECTORS = new Set([
  "de",
  "del",
  "la",
  "las",
  "el",
  "los",
  "en",
  "y",
  "e",
  "o",
  "a",
  "al",
  "con",
  "sin",
  "para",
  "por",
]);

function smartCase(text: string): string {
  const letters = text.replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ]/g, "");
  if (!letters) return text;
  const upperCount = (letters.match(/[A-ZÑÁÉÍÓÚ]/g) ?? []).length;
  const ratio = upperCount / letters.length;
  if (ratio > 0.05 && ratio < 0.72) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  return text
    .split(/\s+/)
    .map((word, idx) => {
      const bare = word.replace(/^[([{"']+|[)\]}"'.,;:]+$/g, "").toUpperCase();
      if (UPPER_ACRONYMS.has(bare)) return word.toUpperCase();
      const lower = word.toLowerCase();
      if (idx > 0 && LOWER_CONNECTORS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

export function cleanDisplayTitle(raw: string): string {
  if (!raw) return "Convocatoria vigente";
  let text = raw
    .replace(/¡+|\!+/g, " ")
    .replace(/(?<=[a-zA-ZñÑáéíóúÁÉÍÓÚ])(?:\/(?:as?|os?)|\((?:a\/o|o\/a|as?|os?)\))(?![a-zA-ZñÑáéíóúÁÉÍÓÚ])/gi, "")
    .replace(/\b(?:c\/sin\s+exp\.?|con\/sin\s+exp\.?|con\s+o\s+sin\s+exp(?:eriencia)?\.?|sin\s+experiencia)\b/gi, " ")
    .replace(/\b(?:urgente|ingreso\s+inmediato|incorporaci[oó]n\s+inmediata|contrataci[oó]n\s+inmediata|trabaja\s+y\s+estudia)\b/gi, " ")
    .replace(/\b(?:se\s+necesitan?|se\s+buscan?|se\s+requieren?)\s*(?:\d+\s*)?/gi, " ")
    .replace(/\b(?:part\s*time|full\s*time|semi\s*full)\s*(?:s\/\.?\s*\d[\d.,]*)?/gi, " ")
    .replace(/\bs\/\.?\s*\d[\d.,]*\b/gi, " ")
    .replace(/\bgana\s+(?:m[aá]s\s+de\s+)?(?:s\/\.?\s*)?\d[\d.,]*\s*(?:soles)?\b/gi, " ")
    .replace(/\s*(?:\/{2,}|\|{1,}|•|·)\s*/g, " / ");

  const parts = text
    .split(/\s*\/\s*/)
    .map((p) => p.replace(/^[\d\s.,\-:;]+|[\s.,\-:;]+$/g, "").replace(/\s+/g, " ").trim())
    .filter((p) => {
      if (p.length < 4) return false;
      if (/^(?:cerca\s+al?\s+|frente\s+al\s+|elige\s+tu\s+horario|trabaja\s+)/i.test(p)) return false;
      if (/^(?:turno\s+|ma[ñn]ana\s+o\s+tarde|tarde|ma[ñn]ana|noche|madrugada|\d{1,2}\s*(?:am|pm))/i.test(p)) return false;
      return true;
    });

  const joined = (parts.length > 0 ? parts.slice(0, 2).join(" - ") : raw)
    .replace(/\s*-\s*-\s*/g, " - ")
    .replace(/\s+/g, " ")
    .replace(/^[\s\-–—/|,;:.]+|[\s\-–—/|,;:.]+$/g, "");

  return smartCase(joined) || raw.trim();
}

export function cleanEntityLabel(raw: string): string {
  if (!raw) return "Entidad convocante";
  const normalized = raw
    .replace(/\bSOCIEDAD\s+AN[OÓ]NIMA\s+CERRADA\b/gi, "S.A.C.")
    .replace(/\bSOCIEDAD\s+AN[OÓ]NIMA\s+ABIERTA\b/gi, "S.A.A.")
    .replace(/\bSOCIEDAD\s+AN[OÓ]NIMA\b/gi, "S.A.")
    .replace(/\bEMPRESA\s+INDIVIDUAL\s+DE\s+RESPONSABILIDAD\s+LIMITADA\b/gi, "E.I.R.L.")
    .replace(/\bSOCIEDAD\s+COMERCIAL\s+DE\s+RESPONSABILIDAD\s+LIMITADA\b/gi, "S.R.L.")
    .replace(/\bS\.?\s*A\.?\s*C\.?(?!\w)/gi, "S.A.C.")
    .replace(/\bE\.?\s*I\.?\s*R\.?\s*L\.?(?!\w)/gi, "E.I.R.L.")
    .replace(/\bS\.?\s*R\.?\s*L\.?(?!\w)/gi, "S.R.L.")
    .replace(/\bS\.A\.?(?!\w)/gi, "S.A.")
    .replace(/\.{2,}/g, ".")
    .replace(/\s+/g, " ")
    .trim();
  return smartCase(normalized);
}

export function shortContractLabel(raw: string | null): string | null {
  if (!raw) return null;
  const low = raw.toLowerCase();
  if (low.includes("indeterminado")) return "Plazo indeterminado";
  if (low.includes("inicio o incremento")) return "Plazo fijo";
  if (low.includes("necesidades del mercado")) return "Necesidades del mercado";
  if (low.includes("obra determinada") || low.includes("servicio espec")) return "Por obra o servicio";
  if (low.includes("ocasional")) return "Contrato ocasional";
  if (low.includes("suplencia")) return "Suplencia";
  if (low.includes("cas")) return "CAS (D.L. 1057)";
  return raw.length > 28 ? `${raw.slice(0, 26).trim()}...` : raw;
}
