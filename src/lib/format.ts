import type { Lang } from './i18n';

export function formatNumber(n: number, lang: Lang): string {
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
  try {
    return new Intl.NumberFormat(locale).format(n);
  } catch {
    return n.toLocaleString();
  }
}

export function formatCompact(n: number, lang: Lang): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + (lang === 'ar' ? 'م' : 'M');
  if (n >= 1_000) return (n / 1_000).toFixed(n >= 100_000 ? 0 : 1) + (lang === 'ar' ? 'ألف' : 'K');
  return String(n);
}

export function formatCurrency(n: number, lang: Lang): string {
  return '$' + formatNumber(n, lang);
}

/** Deterministic soft avatar colour from a name — keeps the board looking hand-tuned. */
export function avatarTint(name: string): string {
  const palette = [
    'linear-gradient(135deg,#a78bfa,#8b5cf6)',
    'linear-gradient(135deg,#fbbf24,#f59e0b)',
    'linear-gradient(135deg,#34d399,#10b981)',
    'linear-gradient(135deg,#60a5fa,#3b82f6)',
    'linear-gradient(135deg,#fb7185,#f43f5e)',
    'linear-gradient(135deg,#f472b6,#db2777)',
    'linear-gradient(135deg,#22d3ee,#0891b2)',
  ];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
