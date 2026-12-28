import { useState } from 'react';
import { Plus, Trash2, Pencil, Trophy, Coins, Eye, KeyRound, Timer } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { ImageSlot, TextInput } from '../components/ImageUpload';
import { Badge } from '../components/ui';
import { seedWinBanners, type WinBannerRow } from '../lib/ops';

const FORMATS: WinBannerRow['format'][] = ['svga', 'vap', 'mp4', 'image'];

const blank = (): WinBannerRow => ({
  id: newId(), title: '', file: '', format: 'svga', minCoins: 30000, durationSec: 6,
  winnerKey: 'winner_photo', coinsKey: 'won_coins', gameKey: 'game_image', active: true, shown: 0,
});

export default function GameWinBanners() {
  const { t } = useI18n();
  const { push } = useToast();
  const rows = useCollection<WinBannerRow>('data:winBanners', seedWinBanners);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<WinBannerRow | null>(null);
  const [form, setForm] = useState<WinBannerRow>(blank());
  const [confirm, setConfirm] = useState<WinBannerRow | null>(null);

  const save = () => {
    if (!form.title.trim()) return push(t('form.nameRequired'), 'bad');
    if (editing) {
      rows.update(editing.id, form);
      push(t('form.updated'));
    } else {
      rows.add(form);
      push(t('form.created'));
    }
    setOpen(false);
  };

  const active = rows.items.filter((r) => r.active);
  const lowest = active.length ? Math.min(...active.map((r) => r.minCoins)) : 0;

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('wb.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('wb.sub')}</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm(blank());
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('wb.add')}
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { icon: Trophy, label: t('wb.count'), value: String(rows.items.length) },
          { icon: Eye, label: t('wb.activeCount'), value: String(active.length) },
          { icon: Coins, label: t('wb.lowestThreshold'), value: lowest.toLocaleString() },
          { icon: Eye, label: t('wb.shown'), value: rows.items.reduce((s, r) => s + r.shown, 0).toLocaleString() },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <s.icon className="mb-2 h-4 w-4 text-[var(--brand)]" />
            <div className="font-mono text-lg font-bold text-[var(--ink)]">{s.value}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
          </div>
        ))}
      </div>

      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {rows.items.map((r) => (
          <li key={r.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            <div className="relative aspect-[16/9] bg-[var(--chip)]">
              {r.file && r.format === 'image' ? (
                <img src={r.file} alt={r.title} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center">
                  <Trophy className="h-8 w-8 text-[var(--brand)] opacity-40" />
                </div>
              )}
              <span className="absolute start-2 top-2 rounded-md bg-[var(--brand)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                {r.format}
              </span>
              <span className={`absolute end-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${r.active ? 'bg-emerald-500 text-white' : 'bg-black/60 text-white'}`}>
                {r.active ? t('status.active') : t('status.inactive')}
              </span>
            </div>

            <div className="p-3.5">
              <h3 className="truncate text-[13px] font-bold text-[var(--ink)]">{r.title}</h3>

              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[var(--dim)]">
                <span className="inline-flex items-center gap-1">
                  <Coins className="h-3 w-3" />
                  {t('wb.from')} {r.minCoins.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Timer className="h-3 w-3" />
                  {r.durationSec}s
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {r.shown.toLocaleString()}
                </span>
              </div>

              <div className="mt-2.5 space-y-1 rounded-xl bg-[var(--chip)] p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                  <KeyRound className="h-3 w-3" />
                  {t('wb.injectedKeys')}
                </div>
                {[
                  { k: r.winnerKey, label: t('wb.winnerKey') },
                  { k: r.coinsKey, label: t('wb.coinsKey') },
                  { k: r.gameKey, label: t('wb.gameKey') },
                ].map((x) => (
                  <div key={x.k} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-[var(--dim)]">{x.label}</span>
                    <code className="shrink-0 rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--brand)]">
                      {x.k}
                    </code>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-1.5">
                <button
                  onClick={() => rows.update(r.id, { ...r, active: !r.active })}
                  className="min-h-9 flex-1 rounded-lg border border-[var(--line)] text-[11px] font-bold text-[var(--dim)]"
                >
                  {r.active ? t('gm.disable') : t('gm.enable')}
                </button>
                <button
                  onClick={() => {
                    setEditing(r);
                    setForm({ ...r });
                    setOpen(true);
                  }}
                  aria-label={t('tbl.edit')}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setConfirm(r)}
                  aria-label={t('tbl.delete')}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <p className="text-[11px] leading-relaxed text-[var(--dim)]">{t('wb.behaviour')}</p>
      </div>

      <Modal
        open={open}
        title={editing ? t('wb.edit') : t('wb.add')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button onClick={save} className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white">
              {t('form.save')}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <ImageSlot
          label={t('wb.file')}
          url={form.file}
          aspect="16 / 9"
          onChange={(url) => setForm((f) => ({ ...f, file: url }))}
          hint={t('wb.fileHint')}
        />
        <TextInput label={t('wb.titleField')} value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />

        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('wb.format')}
          </span>
          <div className="grid grid-cols-4 gap-2">
            {FORMATS.map((x) => (
              <button
                key={x}
                onClick={() => setForm((f) => ({ ...f, format: x }))}
                className={`rounded-xl border py-2 text-[11px] font-bold uppercase transition-colors ${
                  form.format === x ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]' : 'border-[var(--line)] text-[var(--dim)]'
                }`}
              >
                {x}
              </button>
            ))}
          </div>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <TextInput
            label={t('wb.minCoins')}
            type="number"
            value={form.minCoins}
            onChange={(v) => setForm((f) => ({ ...f, minCoins: Number(v) || 0 }))}
            hint={t('wb.minCoinsHint')}
          />
          <TextInput
            label={t('wb.duration')}
            type="number"
            value={form.durationSec}
            onChange={(v) => setForm((f) => ({ ...f, durationSec: Number(v) || 0 }))}
          />
        </div>

        <TextInput label={t('wb.winnerKey')} value={form.winnerKey} onChange={(v) => setForm((f) => ({ ...f, winnerKey: v }))} />
        <TextInput label={t('wb.coinsKey')} value={form.coinsKey} onChange={(v) => setForm((f) => ({ ...f, coinsKey: v }))} />
        <TextInput label={t('wb.gameKey')} value={form.gameKey} onChange={(v) => setForm((f) => ({ ...f, gameKey: v }))} />

        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-bold text-[var(--ink)]">{t('status.active')}</span>
        </label>
      </Modal>

      <Modal
        open={!!confirm}
        title={t('form.confirmDelete')}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (confirm) rows.remove(confirm.id);
                push(t('form.deleted'), 'bad');
                setConfirm(null);
              }}
              className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
            >
              {t('form.delete')}
            </button>
            <button
              onClick={() => setConfirm(null)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink)]">
          {t('form.deleteBody')} <strong>{confirm?.title}</strong>؟
        </p>
      </Modal>
    </>
  );
}
