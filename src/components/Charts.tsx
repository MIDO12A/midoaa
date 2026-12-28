import type { DayPoint } from '../lib/data';
import { useInView } from './Reveal';

/** Smooth area+line chart over N day points — pure SVG, no chart library. */
export function ActivityChart({ data }: { data: DayPoint[] }) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const W = 720;
  const H = 240;
  const PAD = { t: 16, r: 8, b: 26, l: 8 };

  const max = Math.max(...data.map((d) => d.users));
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;

  const pts = data.map((d, i) => {
    const x = PAD.l + (i / (data.length - 1)) * innerW;
    const y = PAD.t + innerH - (d.users / max) * innerH;
    return { x, y, d };
  });

  const path = pts
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const p0 = pts[i - 1];
      const cx = (p0.x + p.x) / 2;
      return `C ${cx} ${p0.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(' ');

  const area = `${path} L ${pts[pts.length - 1].x} ${PAD.t + innerH} L ${pts[0].x} ${PAD.t + innerH} Z`;
  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div ref={ref} className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full sm:h-60" role="img" aria-label="Active users over time">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines.map((g) => (
          <line
            key={g}
            x1={PAD.l}
            x2={W - PAD.r}
            y1={PAD.t + innerH * g}
            y2={PAD.t + innerH * g}
            stroke="currentColor"
            className="text-[var(--line)]"
            strokeWidth="1"
          />
        ))}

        {seen && (
          <>
            <path d={area} fill="url(#areaFill)" className="anim-in" />
            <path d={path} stroke="#6366f1" className="chart-line" />
          </>
        )}

        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3" fill="#6366f1" opacity={seen ? 1 : 0} className="anim-in">
              <title>{`${p.d.label}: ${p.d.users.toLocaleString()}`}</title>
            </circle>
            {(i % 2 === 0 || i === data.length - 1) && (
              <text x={p.x} y={H - 6} textAnchor="middle" className="fill-[var(--dim)]" fontSize="10">
                {p.d.label}
              </text>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Horizontal bar list — readable at any width. */
export function BarList({
  items,
}: {
  items: { label: string; value: number; hint?: string; color?: string }[];
}) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div ref={ref} className="space-y-3">
      {items.map((it, idx) => (
        <div key={it.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
            <span className="truncate font-medium text-[var(--ink)]">{it.label}</span>
            <span className="shrink-0 font-mono text-[11px] text-[var(--dim)]">
              {it.hint ?? it.value.toLocaleString()}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06] light:bg-black/[0.06]">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: seen ? `${(it.value / max) * 100}%` : '0%',
                transitionDelay: `${idx * 60}ms`,
                background: it.color ?? 'linear-gradient(90deg,#6366f1,#8b5cf6)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Donut for a small breakdown. */
export function Donut({
  slices,
  size = 150,
}: {
  slices: { label: string; value: number; color: string }[];
  size?: number;
}) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const r = 54;
  const c = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0;

  return (
    <div ref={ref} className="flex flex-wrap items-center justify-center gap-6">
      <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label="Device split">
        <g transform="rotate(-90 70 70)">
          {slices.map((s) => {
            const len = (s.value / total) * c;
            const el = (
              <circle
                key={s.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth="18"
                strokeDasharray={`${seen ? len : 0} ${c}`}
                strokeDashoffset={-offset}
                style={{ transition: 'stroke-dasharray 900ms cubic-bezier(.22,1,.36,1)' }}
              />
            );
            offset += len;
            return el;
          })}
        </g>
        <text x="70" y="66" textAnchor="middle" className="fill-[var(--ink)]" fontSize="20" fontWeight="700">
          {total}%
        </text>
        <text x="70" y="84" textAnchor="middle" className="fill-[var(--dim)]" fontSize="9">
          TOTAL
        </text>
      </svg>
      <ul className="space-y-2">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="text-[var(--ink)]">{s.label}</span>
            <span className="font-mono text-[11px] text-[var(--dim)]">{s.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Compact sparkline for KPI tiles. */
export function Sparkline({ values, color = '#6366f1' }: { values: number[]; color?: string }) {
  const W = 100;
  const H = 28;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const d = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * W;
      const y = H - ((v - min) / span) * (H - 4) - 2;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-7 w-16" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
