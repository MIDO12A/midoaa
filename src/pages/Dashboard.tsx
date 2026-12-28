import { Link } from 'react-router-dom';
import {
  Users, Wifi, DoorOpen, DollarSign, Gift, UserPlus, Coins, Flag,
  Mic, ArrowUpRight, type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useCountUp, useInView } from '../components/Reveal';
import { Card, CardHead, Badge, Delta } from '../components/ui';
import { ActivityChart, BarList, Donut, Sparkline } from '../components/Charts';
import {
  kpis, kpisSecondary, activity, topGifts, topRooms, recentActivity, deviceSplit, type Kpi,
} from '../lib/data';
import { formatCurrency, formatNumber, formatCompact } from '../lib/format';
import type { Dict } from '../lib/i18n';

const ICONS: Record<string, LucideIcon> = {
  users: Users, wifi: Wifi, door: DoorOpen, coin: DollarSign,
  gift: Gift, userPlus: UserPlus, coins: Coins, flag: Flag,
};

const TONES: Record<string, string> = {
  indigo: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
};

const SERIES = [
  [12, 14, 13, 16, 17, 16, 19, 18, 20, 19, 21, 23, 22, 24],
  [31, 30, 32, 31, 33, 32, 34, 33, 35, 34, 36, 35, 37, 38],
  [8, 9, 9, 10, 11, 10, 12, 11, 13, 12, 14, 13, 15, 16],
  [6, 7, 7, 8, 9, 9, 10, 11, 11, 12, 13, 13, 14, 15],
];

function KpiTile({ kpi, index }: { kpi: Kpi; index: number }) {
  const { t, lang } = useI18n();
  const { ref, seen } = useInView<HTMLDivElement>();
  const value = useCountUp(seen ? kpi.value : 0);
  const Icon = ICONS[kpi.icon] ?? Users;

  return (
    <div
      ref={ref}
      style={{ animationDelay: `${index * 50}ms` }}
      className="anim-up rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:p-5"
    >
      <div className="mb-2.5 flex items-start justify-between gap-2 sm:mb-3">
        <div className={`grid h-9 w-9 place-items-center rounded-xl sm:h-10 sm:w-10 ${TONES[kpi.tone]}`}>
          <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </div>
        <span className="hidden sm:block">
          <Sparkline
            values={SERIES[index % SERIES.length]}
            color={kpi.tone === 'rose' ? '#f43f5e' : '#6366f1'}
          />
        </span>
      </div>
      <div className="font-mono text-lg font-bold tracking-tight text-[var(--ink)] sm:text-[26px]">
        {kpi.format === 'currency' ? formatCurrency(value, lang) : formatNumber(value, lang)}
      </div>
      <div className="mt-1 flex flex-col gap-0.5 sm:mt-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-2 sm:gap-y-1">
        <span className="text-[10px] font-bold uppercase leading-tight tracking-wider text-[var(--dim)]">
          {t(kpi.key as keyof Dict)}
        </span>
        <Delta value={kpi.delta} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t, lang } = useI18n();

  const quick = [
    { to: '/users', label: 'quick.users', icon: Users, tone: 'indigo' },
    { to: '/rooms', label: 'quick.rooms', icon: Mic, tone: 'emerald' },
    { to: '/gifts', label: 'quick.gifts', icon: Gift, tone: 'violet' },
    { to: '/reports', label: 'quick.reports', icon: DollarSign, tone: 'amber' },
  ];

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('nav.dashboard')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('app.tagline')}</p>
        </div>
        <Badge tone="good">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {t('online.now')} · {formatNumber(3174, lang)}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        {kpis.map((k, i) => (
          <KpiTile key={k.key} kpi={k} index={i} />
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead
            title={t('chart.activity')}
            sub={t('chart.activitySub')}
            right={<Badge tone="brand">14d</Badge>}
          />
          <ActivityChart data={activity} />
        </Card>
        <Card>
          <CardHead title={t('chart.devices')} />
          <Donut slices={deviceSplit} />
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4 xl:grid-cols-4">
        {kpisSecondary.map((k) => {
          const Icon = ICONS[k.icon] ?? Gift;
          return (
            <div key={k.key} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:p-4">
              <div className={`mb-2 grid h-8 w-8 place-items-center rounded-lg ${TONES[k.tone]}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="font-mono text-base font-bold text-[var(--ink)] sm:text-xl">
                {formatCompact(k.value, lang)}
              </div>
              <div className="mt-1 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-1">
                <span className="truncate text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                  {t(k.key as keyof Dict)}
                </span>
                <Delta value={k.delta} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-3">
        <Card>
          <CardHead title={t('chart.rooms')} sub={t('chart.roomsSub')} />
          <ul className="space-y-3">
            {topRooms.slice(0, 4).map((r) => (
              <li key={r.name} className="flex items-center gap-3">
                <span className={`h-2 w-2 shrink-0 rounded-full ${r.status === 'live' ? 'bg-emerald-500' : 'bg-[var(--dim)]'}`} />
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[var(--ink)]">{r.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-[var(--dim)]">{r.listeners}</span>
              </li>
            ))}
          </ul>
          <Link to="/rooms" className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand)]">
            {t('quick.rooms')}
            <ArrowUpRight className="h-3 w-3 flip-rtl" />
          </Link>
        </Card>

        <Card>
          <CardHead title={t('quick.title')} />
          <div className="grid grid-cols-2 gap-2.5">
            {quick.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className={`group flex flex-col gap-2 rounded-xl ${TONES[q.tone]} p-3.5 transition-transform hover:scale-[1.02]`}
              >
                <q.icon className="h-5 w-5" />
                <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--ink)]">
                  {t(q.label as keyof Dict)}
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 flip-rtl" />
                </span>
              </Link>
            ))}
          </div>
        </Card>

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
      </div>

      <Card className="mt-3 sm:mt-4">
        <CardHead title={t('recent.title')} />
        <ul className="divide-y divide-[var(--line)]">
          {recentActivity.map((a) => {
            const glyphs: Record<string, string> = { gift: '🎁', user: '👤', room: '🔊', report: '🚩' };
            return (
              <li key={a.id} className="flex items-center gap-3 py-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--chip)] text-xs">
                  {glyphs[a.kind]}
                </span>
                <p className="min-w-0 flex-1 truncate text-[12px] text-[var(--ink)]">{a.text}</p>
                <span className="shrink-0 text-[10px] text-[var(--dim)]">{a.time}</span>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
