/** Helpers de formato de fechas y numeros (es-AR). */

export const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export const MONTHS_ES_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

/** Lunes primero: getDay() devuelve 0=domingo, se remapea. */
export const WEEKDAYS_ES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

/** Fecha de hoy como 'AAAA-MM-DD' en hora local (sin corrimiento UTC). */
export function todayISO() {
  return dateToISO(new Date());
}

/** Date -> 'AAAA-MM-DD' usando componentes locales. */
export function dateToISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 'AAAA-MM-DD' -> Date local (mediodia, para evitar saltos por zona horaria). */
export function isoToDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function isValidISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return false;
  const date = isoToDate(iso);
  return !Number.isNaN(date.getTime()) && dateToISO(date) === iso;
}

/** '2026-01-15' -> '15 ene' */
export function formatDateShort(iso) {
  const date = isoToDate(iso);
  return `${date.getDate()} ${MONTHS_ES_SHORT[date.getMonth()]}`;
}

/** '2026-01-15' -> '15 ene 2026' */
export function formatDateLong(iso) {
  const date = isoToDate(iso);
  return `${date.getDate()} ${MONTHS_ES_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** '2026-01' -> 'enero 2026' */
export function formatMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTHS_ES[m - 1]} ${y}`;
}

/** Indice 0..6 con lunes primero. */
export function weekdayIndex(iso) {
  const day = isoToDate(iso).getDay();
  return (day + 6) % 7;
}

/** Separador de miles, sin signo forzado. */
export function formatNumber(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const fixed = Number(value).toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const sign = intPart.startsWith('-') ? '-' : '';
  const digits = sign ? intPart.slice(1) : intPart;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${grouped}${decPart ? `,${decPart}` : ''}`;
}

/** Siempre con signo explicito: '+1.250' / '-320' / '0'. */
export function formatSigned(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const num = Number(value);
  if (num === 0) return '0';
  const prefix = num > 0 ? '+' : '';
  return `${prefix}${formatNumber(num, decimals)}`;
}

export function formatPercent(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${formatNumber(value, decimals)}%`;
}

/** 95 -> '1h 35m' ; 45 -> '45m' ; 0/null -> '—' */
export function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return '—';
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatHours(minutes) {
  if (!minutes || minutes <= 0) return '—';
  return `${formatNumber(minutes / 60, 1)}h`;
}

/** Racha: 3 -> '3 W' ; -2 -> '2 L' ; 0 -> '—' */
export function formatStreak(streak) {
  if (!streak) return '—';
  return `${Math.abs(streak)} ${streak > 0 ? 'W' : 'L'}`;
}
