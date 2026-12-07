const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** 1234.5 -> "$1,234.50" (Canadian dollars; written by hand so it works on every device). */
export function formatMoney(value: number): string {
  const sign = value < 0 ? '-' : '';
  const fixed = Math.abs(value).toFixed(2);
  const [whole, cents] = fixed.split('.');
  return `${sign}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

/** Amount with a leading + or - for transaction rows. */
export function formatSigned(value: number, type: 'income' | 'expense'): string {
  return `${type === 'income' ? '+' : '-'}${formatMoney(value)}`;
}

/** 1158.94 -> "$1.16k" for the donut centre. */
export function formatCompact(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(2)}k`;
  return formatMoney(value);
}

/** "2026-11-22" -> "Nov 22, 2026" (no Date object, so no time-zone surprises). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS_SHORT[m - 1]} ${d}, ${y}`;
}

/** "2026-11" -> "November 2026" */
export function formatMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  if (!y || !m) return key;
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

/** "2026-11" -> "Nov" */
export function formatMonthShort(key: string): string {
  const m = Number(key.split('-')[1]);
  return MONTHS_SHORT[m - 1] ?? key;
}

export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7);
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number);
  const index = y * 12 + (m - 1) + delta;
  const ny = Math.floor(index / 12);
  const nm = (index % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}

/** Days left in the month if `key` is the current month, otherwise null. */
export function daysLeftInMonth(key: string, now: Date = new Date()): number | null {
  if (monthKeyOf(todayISO(now)) !== key) return null;
  const [y, m] = key.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  return lastDay - now.getDate();
}

/** True for a real calendar date written as YYYY-MM-DD. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}
