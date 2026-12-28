import { useMemo, useState } from 'react';
import { TriangleAlert, Move, ZoomIn, Eye, RotateCcw } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection } from '../lib/store';
import { ImageSlot } from '../components/ImageUpload';
import { seedScreens, type ScreenPart } from '../lib/ops';

/**
 * Live app screens. Every uploaded image and every offset or zoom is written to
 * the demo store the moment it changes — which is how the real dashboard pushes
 * into the Flutter app through app_config.
 */
export default function AppScreens() {
  const { t } = useI18n();
  const { push } = useToast();
  const screens = useCollection<ScreenPart>('data:screens', seedScreens);

  /**
   * useCollection always hands back an array, but a stale localStorage entry can
   * hold a non-array (an older shape, or a hand-edited value). Normalise once so
   * every read below is safe: filter, map and length included.
   */
  const list = useMemo<ScreenPart[]>(
    () => (Array.isArray(screens.items) ? screens.items : []),
    [screens.items],
  );

  const [selected, setSelected] = useState<string>('');
  const part = list.find((s) => s.id === selected) ?? list[0];
  const conflicts = useMemo(() => list.filter((s) => s && s.conflict), [list]);

  const patch = (next: Partial<ScreenPart>) => {
    if (!part) return;
    screens.update(part.id, { ...part, ...next });
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('sc.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('sc.sub')}</p>
        </div>
        <Eye className="hidden h-5 w-5 text-[var(--dim)] sm:block" />
      </div>

      {/* Nothing to lay out — say so instead of rendering a broken screen. */}
      {!part && (
        <p className="rounded-2xl border border-dashed border-[var(--line)] py-16 text-center text-xs text-[var(--dim)]">
          {t('tbl.none')}
        </p>
      )}

      {part && (
        <>
          {conflicts.length > 0 && (
            <div className="mb-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5">
              <div className="mb-1.5 flex items-center gap-2 text-[12px] font-bold text-amber-700 dark:text-amber-300">
                <TriangleAlert className="h-4 w-4 shrink-0" />
                {t('sc.conflict')}: {conflicts.length}
              </div>
              <ul className="space-y-1">
                {conflicts.map((c) => (
                  <li key={c.id} className="font-mono text-[10px] text-amber-700 dark:text-amber-300">
                    {c.label} → {c.conflict}
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 text-[10px] leading-relaxed text-amber-700 dark:text-amber-300">
                {t('sc.conflictHint')}
              </p>
            </div>
          )}

          {/* screen picker */}
          <div className="no-bar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
            {list.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2.5 text-[11px] font-bold transition-colors ${
                  s.id === part.id ? 'bg-[var(--brand)] text-white' : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)]'
                }`}
              >
                <span className="font-mono">{s.key}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
              <h2 className="mb-3 text-sm font-bold text-[var(--ink)]">{part.label}</h2>
              <ImageSlot
                label={t('sc.asset')}
                url={part.image}
                aspect="9 / 16"
                onChange={(url) => {
                  patch({ image: url });
                  push(t('sc.applied'));
                }}
              />
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">{t('sc.assetHint')}</p>
            </section>

            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                <Move className="h-4 w-4 text-[var(--brand)]" />
                {t('sc.transform')}
              </h2>

              {[
                { key: 'dx' as const, label: t('sc.dx'), min: -50, max: 50, step: 1 },
                { key: 'dy' as const, label: t('sc.dy'), min: -50, max: 50, step: 1 },
                { key: 'scale' as const, label: t('sc.scale'), min: 0.5, max: 2, step: 0.05 },
              ].map((row) => (
                <label key={row.key} className="mb-4 block">
                  <span className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
                    {row.label}
                    <span className="font-mono text-[var(--brand)]">{part[row.key]}</span>
                  </span>
                  <input
                    type="range"
                    min={row.min}
                    max={row.max}
                    step={row.step}
                    value={part[row.key]}
                    onChange={(e) => patch({ [row.key]: Number(e.target.value) } as Partial<ScreenPart>)}
                    className="w-full accent-indigo-600"
                  />
                </label>
              ))}

              <button
                onClick={() => {
                  patch({ dx: 0, dy: 0, scale: 1 });
                  push(t('sc.reset'));
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--dim)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t('sc.reset')}
              </button>

              <div className="mt-4 rounded-xl bg-[var(--chip)] p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                  <ZoomIn className="h-3 w-3" />
                  assetSizes["{part.key}"]
                </div>
                <code className="block break-all font-mono text-[10px] text-[var(--brand)]">
                  {`{ dx: ${part.dx}, dy: ${part.dy}, scale: ${part.scale} }`}
                </code>
              </div>
            </section>
          </div>

          <div
            className="mt-4 flex items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-6"
            aria-hidden="true"
          >
            <div
              className="grid h-40 w-24 place-items-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
              style={{ transform: `translate(${part.dx}px, ${part.dy}px) scale(${part.scale})` }}
            >
              {part.image ? (
                <img src={part.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-[10px] text-[var(--dim)]">{t('up.noImage')}</span>
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-[var(--dim)]">{t('sc.previewNote')}</p>
        </>
      )}
    </>
  );
}
