/** Formatação em pt-BR. Datas AAAA-MM-DD são tratadas como dia civil (sem fuso). */

function civil(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12));
}

export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("pt-BR", { ...opts, timeZone: "UTC" }).format(civil(date));
}

export function formatWeekday(date: string) {
  return formatDate(date, { weekday: "long" });
}

export function formatDateLong(date: string) {
  return formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function formatDateShort(date: string) {
  return formatDate(date, { day: "2-digit", month: "short" }).replace(".", "");
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso)).replace(".", "");
}

/** Preço em centavos; sem valor definido mostra "R$ —" (nunca inventar preço). */
export function formatPrice(cents: number | null) {
  if (cents == null) return "R$ —";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}
