const DASH = '—';

export function money(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return DASH;
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

export function num(n: number | null | undefined, suffix = ''): string {
  if (n == null || Number.isNaN(n)) return DASH;
  return `${n.toLocaleString('en-US')}${suffix}`;
}

export function pct(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return DASH;
  return `${n.toFixed(1)}%`;
}

export function text(s: string | null | undefined): string {
  return s == null || s === '' ? DASH : s;
}

export function yesNo(b: boolean | null | undefined): string {
  if (b == null) return DASH;
  return b ? 'Yes' : 'No';
}
