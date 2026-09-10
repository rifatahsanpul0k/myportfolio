export function dateLabel(value: string) {
  if (/^\d{4}$/.test(value)) return value;
  const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;
  const date = new Date(`${normalized}T00:00:00Z`);
  if (Number.isNaN(date.getTime()))
    throw new Error(`Invalid content date: ${value}`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
    ...(/^\d{4}-\d{2}-\d{2}$/.test(value) ? { day: "numeric" as const } : {}),
  }).format(date);
}
