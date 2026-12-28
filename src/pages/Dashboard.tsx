import { Link } from 'react-router-dom';
import {
  Users, Wifi, DoorOpen, DollarSign, Gift, UserPlus, Coins, Flag,
  ArrowUpRight, type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useCountUp, useInView } from '../components/Reveal';
import { Card, CardHead, Badge, Delta, PageHead } from '../components/ui';
import { ActivityChart, BarList, Donut, Sparkline } from '../components/Charts';
import {
  kpis, kpisSecondary, activity, topGifts, deviceSplit, recentActivity,
  type Kpi,
} from '../lib/data';
import { formatCurrency, formatNumber, formatCompact } from '../lib/format';
import type { Dict } from '../lib/i18n';

const ICONS: Record<string, LucideIcon> = {
  users: Users, wifi: Wifi, door: DoorOpen, coin: DollarSign,
  gift: Gift, userPlus: UserPlus, coins: Coins, flag: Flag,
};

const TONES: Record<string, { bg: string; fg: string }> = {
  indigo: { bg: 'bg-indigo-500/10', fg: 'text-indigo-400' },
  emerald: { bg: 'bg-emerald-500/10', fg: 'text-emerald-400' },
  sky: { bg: 'bg-sky-500/10', fg: 'text-sky-400' },
  amber: { bg: 'bg-amber-500/10', fg: 'text-amber-400' },
  violet: { bg: 'bg-violet-500/10', fg: 'text-violet-400' },
  rose: { bg: 'bg-rose-500/10', fg: 'text-rose-400' },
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
  const tone = TONES[kpi.tone];

  return (
    <div
      ref={ref}
      style={{ animationDelay: `${index * 60}ms` }}
      className="anim-up rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 transition-colors hover:border-white/15 sm:p-5"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone.bg} ${tone.fg}`}>
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <Sparkline values={SERIES[index % SERIES.length]} color={kpi.tone === 'rose' ? '#f43f5e' : '#6366f1'} />
      </div>
      <div className="font-mono text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[26px]">
        {kpi.format === 'currency' ? formatCurrency(value, lang) : formatNumber(value, lang)}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
          {t(kpi.key as keyof Dict)}
        </span>
        <Delta value={kpi.delta} />
      </div>
    </div>
  );
}

function ActivityRow({ item }: { item: (typeof recentActivity)[number] }) {
  const colors: Record<string, string> = {
    gift: 'bg-violet-500/10 text-violet-400',
    user: 'bg-indigo-500/10 text-indigo-400',
    room: 'bg-sky-500/10 text-sky-400',
    report: 'bg-rose-500/10 text-rose-400',
  };
  const glyphs: Record<string, string> = { gift: '🎁', user: '👤', room: '🔊', report: '🚩' };

  return (
    <li className="flex gap-3 py-3">
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs ${colors[item.kind]}`}>
        {glyphs[item.kind]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs leading-relaxed text-[var(--ink)]">{item.text}</p>
        <span className="text-[10px] text-[var(--dim)]">{item.time}</span>
      </div>
    </li>
  );
}

export default function Dashboard() {
  const { t, lang } = useI18n();

  const quick = [
    { to: '/users', label: 'quick.users', icon: Users, tone: 'indigo' },
    { to: '/rooms', label: 'quick.rooms', icon: DoorOpen, tone: 'emerald' },
    { to: '/gifts', label: 'quick.gifts', icon: Gift, tone: 'violet' },
    { to: '/reports', label: 'quick.reports', icon: DollarSign, tone: 'amber' },
  ];

  return (
    <>
      <PageHead
        title={t('nav.dashboard')}
        sub={t('app.tagline')}
        right={
          <Badge tone="good">
            <span className="anim-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t('online.now')}
          </Badge>
        }
      />

      {/* primary KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
        {kpis.map((k, i) => (
          <KpiTile key={k.key} kpi={k} index={i} />
        ))}
      </div>

      {/* chart + devices */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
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

      {/* secondary KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpisSecondary.map((k) => {
          const Icon = ICONS[k.icon] ?? Gift;
          const tone = TONES[k.tone];
          return (
            <div
              key={k.key}
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:p-4"
            >
              <div className={`mb-2 grid h-8 w-8 place-items-center rounded-lg ${tone.bg} ${tone.fg}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="font-mono text-lg font-bold text-[var(--ink)] sm:text-xl">
                {formatCompact(k.value, lang)}
              </div>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="truncate text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                  {t(k.key as keyof Dict)}
                </span>
                <Delta value={k.delta} />
              </div>
            </div>
          );
        })}
      </div>

      {/* gifts + quick + activity */}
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
          <CardHead title={t('quick.title')} />
          <div className="grid grid-cols-2 gap-2.5">
            {quick.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className={`group flex flex-col gap-2 rounded-xl ${TONES[q.tone].bg} p-3.5 transition-transform hover:scale-[1.02]`}
              >
                <q.icon className={`h-5 w-5 ${TONES[q.tone].fg}`} />
                <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--ink)]">
                  {t(q.label as keyof Dict)}
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 flip-rtl" />
                </span>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <CardHead title={t('recent.title')} />
          <ul className="divide-y divide-[var(--line)]">
            {recentActivity.map((a) => (
              <ActivityRow key={a.id} item={a} />
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
