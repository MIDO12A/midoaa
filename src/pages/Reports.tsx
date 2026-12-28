import { useI18n } from '../lib/i18n-context';
import { PageHead, Card, CardHead, Delta } from '../components/ui';
import { ActivityChart, Donut } from '../components/Charts';
import { activity, deviceSplit } from '../lib/data';
import { formatCurrency } from '../lib/format';

export default function Reports() {
  const { t, lang } = useI18n();
  const total = activity.reduce((s, d) => s + d.revenue, 0);
  const best = activity.reduce((a, b) => (b.revenue > a.revenue ? b : a));
  const avg = Math.round(total / activity.length);

  const rows = [
    { label: t('kpi.revenue'), value: formatCurrency(total, lang), delta: 18.2 },
    { label: t('kpi.coins'), value: '8,642,000', delta: 11.9 },
    { label: 'Avg / day', value: formatCurrency(avg, lang), delta: 5.4 },
    { label: t('kpi.gifts'), value: '912,470', delta: 6.3 },
    { label: 'Best day', value: `Day ${best.label}`, delta: 0 },
  ];

  return (
    <>
      <PageHead title={t('page.reports.title')} sub={t('page.reports.sub')} />

      <Card>
        <CardHead
          title={t('chart.activity')}
          sub={t('chart.activitySub')}
          right={<span className="font-mono text-xs font-bold text-emerald-400">{formatCurrency(total, lang)}</span>}
        />
        <ActivityChart data={activity} />
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead title={t('tbl.total')} />
          <table className="w-full text-xs">
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-[var(--line)] last:border-0">
                  <td className="py-3 text-[var(--dim)]">{r.label}</td>
                  <td className="py-3 text-end font-mono font-semibold text-[var(--ink)]">{r.value}</td>
                  <td className="w-20 py-3 text-end">{r.delta ? <Delta value={r.delta} /> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card>
          <CardHead title={t('chart.devices')} />
          <Donut slices={deviceSplit} />
        </Card>
      </div>
    </>
  );
}
