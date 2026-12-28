export function formatNumber(n: number, lang: string): string {
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
  try {
    return new Intl.NumberFormat(locale).format(n);
  } catch {
    return n.toLocaleString();
  }
}

export function formatCompact(n: number, lang: string): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + (lang === 'ar' ? 'م' : 'M');
  if (n >= 1_000) return (n / 1_000).toFixed(n >= 100_000 ? 0 : 1) + (lang === 'ar' ? 'ألف' : 'K');
  return String(n);
}

export function formatCurrency(n: number, lang: string): string {
  return '$' + formatNumber(n, lang);
}
