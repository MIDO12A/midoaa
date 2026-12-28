import { useI18n } from '../lib/i18n-context';
import { PageHead, Card, CardHead } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import { BarList } from '../components/Charts';
import { topGifts, type GiftStat } from '../lib/data';
import { formatCompact, formatNumber } from '../lib/format';

export default function Gifts() {
  const { t, lang } = useI18n();

  const columns: Column<GiftStat>[] = [
    {
      key: 'name',
      label: t('tbl.gift'),
      sortable: true,
      render: (g) => (
        <span className="flex items-center gap-2 font-semibold">
          <span className="text-base">{g.emoji}</span>
          {g.name}
        </span>
      ),
    },
    {
      key: 'price',
      label: t('tbl.price'),
      sortable: true,
      render: (g) => <span className="font-mono">{formatNumber(g.price, lang)}</span>,
    },
    {
      key: 'sent',
      label: t('tbl.sent'),
      sortable: true,
      render: (g) => <span className="font-mono">{formatNumber(g.sent, lang)}</span>,
    },
    {
      key: 'total',
      label: t('tbl.total'),
      sortable: true,
      render: (g) => (
        <span className="font-mono font-semibold text-emerald-400">
          ${formatCompact(g.price * g.sent, lang)}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHead title={t('page.gifts.title')} sub={t('page.gifts.sub')} />

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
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
          <CardHead title={t('tbl.total')} sub="Top 5" />
          <div className="font-mono text-2xl font-bold text-[var(--ink)]">
            ${formatCompact(
              topGifts.reduce((s, g) => s + g.price * g.sent, 0),
              lang,
            )}
          </div>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={topGifts as unknown as Record<string, unknown>[]}
        searchKeys={['name']}
        onEdit={() => {}}
        onDelete={() => {}}
      />
    </>
  );
}
