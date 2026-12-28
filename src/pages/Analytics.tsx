import { useI18n } from '../lib/i18n-context';
import { Card, CardHead, PageHead, Badge } from '../components/ui';
import { ActivityChart, BarList, Donut } from '../components/Charts';
import { activity, topGifts, topRooms, deviceSplit, kpis } from '../lib/data';
import { formatCompact, formatNumber } from '../lib/format';
import type { Dict } from '../lib/i18n';

export default function Analytics() {
  const { t, lang } = useI18n();

  return (
    <>
      <PageHead title={t('nav.analytics')} sub={t('chart.activitySub')} />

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

      <Card className="mt-4">
        <CardHead title={t('chart.activity')} sub={t('chart.activitySub')} right={<Badge tone="brand">14d</Badge>} />
        <ActivityChart data={activity} />
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHead title={t('chart.gifts')} sub={t('chart.giftsSub')} />
          <BarList
            items={topGifts.map((g) => ({
              label: `${g.emoji} ${g.name}`,
              value: g.sent,
              hint: formatCompact(g.sent, lang),
            }))}
          />
        </Card>

        <Card>
          <CardHead title={t('chart.rooms')} sub={t('chart.roomsSub')} />
          <BarList
            items={topRooms.map((r) => ({
              label: r.name,
              value: r.listeners,
              hint: r.listeners.toLocaleString(),
              color: r.status === 'live' ? 'linear-gradient(90deg,#10b981,#34d399)' : undefined,
            }))}
          />
        </Card>

        <Card>
          <CardHead title={t('chart.devices')} />
          <Donut slices={deviceSplit} />
        </Card>
      </div>
    </>
  );
}
