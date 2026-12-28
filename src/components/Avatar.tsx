import type { ReactNode } from 'react';
import { avatarTint, initials } from '../lib/board';

export function AvatarStack({
  names,
  max = 3,
  size = 28,
}: {
  names: string[];
  max?: number;
  size?: number;
}) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;

  return (
    <div className="flex items-center">
      {shown.map((n, i) => (
        <span
          key={n + i}
          title={n}
          style={{
            width: size,
            height: size,
            background: avatarTint(n),
            marginInlineStart: i === 0 ? 0 : -8,
            zIndex: shown.length - i,
          }}
          className="relative grid shrink-0 place-items-center rounded-full text-[9px] font-bold text-white ring-2 ring-[var(--surface)]"
        >
          {initials(n)}
        </span>
      ))}
      {extra > 0 && (
        <span
          style={{ width: size, height: size, marginInlineStart: -8 }}
          className="grid shrink-0 place-items-center rounded-full bg-[var(--chip)] text-[9px] font-bold text-[var(--dim)] ring-2 ring-[var(--surface)]"
        >
          +{extra}
        </span>
      )}
    </div>
  );
}

/** Soft inline artwork used as a task thumbnail — keeps the page offline-safe. */
export function Thumb({ kind }: { kind: 'plants' | 'flowers' | 'rooms' | 'phones' | 'none' }) {
  if (kind === 'none') return null;

  const base = 'relative overflow-hidden rounded-xl';

  if (kind === 'phones') {
    return (
      <div className={`${base} flex items-end gap-2 bg-[#eef4ec] p-3`} style={{ height: 132 }}>
        <div className="h-[86%] w-1/3 rounded-t-lg bg-white shadow-sm ring-1 ring-black/5" />
        <div className="h-[100%] w-1/3 rounded-t-lg bg-[#2f2f35] shadow-sm" />
        <div className="h-[92%] w-1/3 rounded-t-lg bg-[#b91c1c] shadow-sm" />
      </div>
    );
  }

  if (kind === 'flowers') {
    return (
      <div
        className={`${base} bg-[radial-gradient(circle_at_30%_30%,#fecdd3,transparent_55%),radial-gradient(circle_at_70%_60%,#bbf7d0,transparent_50%),linear-gradient(160deg,#f8fafc,#eef2f6)]`}
        style={{ height: 132 }}
      >
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[#e7ece9]" />
        <div className="absolute bottom-4 left-6 h-10 w-10 rounded-full bg-rose-300/70 blur-[1px]" />
        <div className="absolute bottom-6 right-8 h-12 w-12 rounded-full bg-emerald-300/70 blur-[1px]" />
      </div>
    );
  }

  if (kind === 'plants') {
    return (
      <div className={`${base} bg-[linear-gradient(170deg,#f1f5f2,#e2e8e4)]`} style={{ height: 132 }}>
        <div className="absolute inset-x-4 bottom-0 flex items-end justify-around">
          <div className="h-16 w-10 rounded-t-md bg-[#3f6212] opacity-70" />
          <div className="h-24 w-12 rounded-t-md bg-[#166534] opacity-60" />
          <div className="h-14 w-9 rounded-t-md bg-[#4d7c0f] opacity-70" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-3 bg-[#d6d3d1]" />
      </div>
    );
  }

  return (
    <div className={`${base} bg-[linear-gradient(160deg,#f5f5f7,#e8e8ee)]`} style={{ height: 132 }}>
      <div className="absolute inset-x-6 bottom-0 flex items-end justify-center gap-3">
        <div className="h-20 w-12 rounded-t-lg bg-white shadow-sm ring-1 ring-black/5" />
        <div className="h-24 w-12 rounded-t-lg bg-[#d4d4d8] shadow-sm" />
      </div>
    </div>
  );
}

export function Bubble({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--dim)]">
      {children}
    </span>
  );
}
