const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" });

/**
 * Mensualidades desde hoy hasta el evento (AAAA-MM-DD), como las cobra la API: un cobro hoy y otro cada mes, sin
 * contar el día del evento; mínimo una. null si el evento ya pasó.
 */
export function rentMonths(eventDate: string, today = TODAY.format(new Date())): number | null {
  if (eventDate < today) return null;
  const [y, m, d] = today.split("-").map(Number) as [number, number, number];
  let months = 1;
  while (months < 120) {
    const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
    const next = new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
    if (next >= eventDate) break;
    months += 1;
  }
  return months;
}
