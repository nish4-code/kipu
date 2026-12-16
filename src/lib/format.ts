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
