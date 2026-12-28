import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import DataTable, { type Column } from '../components/DataTable';
import { Badge } from '../components/ui';
import { formatNumber } from '../lib/format';
import { AvatarStack } from '../components/Avatar';
import { activity, topGifts, topRooms, deviceSplit, kpis } from '../lib/data';
import type { Dict } from '../lib/i18n';

/**
 * Analytics — real figures from the demo dataset, laid out in the board's style.
 */
export default function Analytics() {
  const { t, lang } = useI18n();
  const { push } = useToast();

  const total = activity.reduce((s, d) => s + d.revenue, 0);
  const best = activity.reduce((a, b) => (b.revenue > a.revenue ? b : a));

  return (
    <>
      <div className="mb-4 mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('nav.analytics')}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--dim)]">{t('chart.activitySub')}</p>
        </div>
        <button
          onClick={() => push(t('form.exported'))}
          className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold text-[var(--ink)] transition-colors hover:bg-[var(--chip)]"
        >
          {t('export')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.key} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
              {t(k.key as keyof Dict)}
            </div>
            <div className="mt-1.5 font-mono text-xl font-bold text-[var(--ink)]">
              {formatNumber(k.value, lang)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 lg:col-span-2">
          <h3 className="mb-1 text-sm font-semibold text-[var(--ink)]">{t('chart.activity')}</h3>
          <p className="mb-4 text-[11px] text-[var(--dim)]">{t('chart.activitySub')}</p>
          <ul className="divide-y divide-[var(--line)]">
            {[
              { label: t('kpi.revenue'), value: total, delta: 18.2 },
              { label: t('kpi.coins'), value: 8642000, delta: 11.9 },
              { label: t('kpi.gifts'), value: 912470, delta: 6.3 },
              { label: t('kpi.users'), value: 48213, delta: 12.4 },
            ].map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-3 py-3">
                <span className="text-[13px] text-[var(--dim)]">{r.label}</span>
                <span className="font-mono text-[13px] font-bold text-[var(--ink)]">
                  {formatNumber(r.value, lang)}
                </span>
                <span className="w-16 text-end text-[11px] font-bold text-emerald-600">
                  ↑ {r.delta}%
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-[var(--dim)]">
            {t('board.bestDay')}: <strong className="font-mono text-[var(--ink)]">#{best.label}</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--ink)]">{t('chart.devices')}</h3>
          <ul className="space-y-3">
            {deviceSplit.map((d) => (
              <li key={d.label}>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="text-[var(--ink)]">{d.label}</span>
                  <span className="font-mono text-[var(--dim)]">{d.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--chip)]">
                  <div className="h-full rounded-full" style={{ width: `${d.value}%`, background: d.color }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--ink)]">{t('chart.gifts')}</h3>
          <ul className="space-y-3">
            {topGifts.map((g) => (
              <li key={g.name} className="flex items-center gap-3">
                <span className="text-base">{g.emoji}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--ink)]">{g.name}</span>
                <span className="font-mono text-[11px] text-[var(--dim)]">{formatNumber(g.sent, lang)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--ink)]">{t('chart.rooms')}</h3>
          <ul className="space-y-3">
            {topRooms.map((r) => (
              <li key={r.name} className="flex items-center gap-3">
                <span className={`h-2 w-2 shrink-0 rounded-full ${r.status === 'live' ? 'bg-emerald-500' : 'bg-[var(--dim)]'}`} />
                <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--ink)]">{r.name}</span>
                <span className="shrink-0">
                  <Badge tone={r.status === 'live' ? 'good' : 'neutral'}>
                    {r.status === 'live' ? t('status.live') : t('status.inactive')}
                  </Badge>
                </span>
                <span className="font-mono text-[11px] text-[var(--dim)]">{r.listeners}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
