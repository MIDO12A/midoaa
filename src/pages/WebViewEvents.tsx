import { useState } from 'react';
import {
  Plus, Trash2, Pencil, ExternalLink, RefreshCw, Trophy, Coins, Gamepad2,
  AlertTriangle, CheckCircle2, XCircle, Radio, Crown, Medal,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { TextInput } from '../components/ImageUpload';
import { Badge } from '../components/ui';
import { seedWebEvents, seedRanks, type WebEvent, type EventGame } from '../lib/ops';

const healthIcon = { ok: CheckCircle2, slow: AlertTriangle, broken: XCircle };
const healthTone: Record<string, 'good' | 'warn' | 'bad'> = { ok: 'good', slow: 'warn', broken: 'bad' };

const blank = (): WebEvent => ({
  id: newId(), title: '', url: '', spins: 3, dailyReward: 0, topReward: 0,
  games: [], published: false, linkHealth: 'ok', players: 0,
  at: new Date().toISOString().slice(0, 16).replace('T', ' '),
});

export default function WebViewEvents() {
  const { t } = useI18n();
  const { push } = useToast();
  const events = useCollection<WebEvent>('data:webEvents', seedWebEvents);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<WebEvent | null>(null);
  const [form, setForm] = useState<WebEvent>(blank());
  const [checking, setChecking] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(blank());
    setOpen(true);
  };

  const openEdit = (e: WebEvent) => {
    setEditing(e);
    setForm({ ...e });
    setOpen(true);
  };

  const save = () => {
    if (!form.title.trim()) return push(t('form.nameRequired'), 'bad');
    if (editing) {
      events.update(editing.id, form);
      push(t('form.updated'));
    } else {
      events.add(form);
      push(t('form.created'));
    }
    setOpen(false);
  };

  /**
   * Link check. A live deployment would fetch the URL here; the demo reads a
   * well-formed URL and reports a plausible verdict so the UI behaves honestly.
   */
  const checkLink = async (row: WebEvent) => {
    setChecking(row.id);
    const ok = /^https:\/\/[^\s]+$/.test(row.url.trim());
    setTimeout(() => {
      const health: WebEvent['linkHealth'] = ok ? (row.url.includes('?') ? 'ok' : 'slow') : 'broken';
      events.update(row.id, { ...row, linkHealth: health });
      push(t(health === 'ok' ? 'ev.linkOk' : health === 'slow' ? 'ev.linkSlow' : 'ev.linkBroken'), health === 'broken' ? 'bad' : 'good');
      setChecking(null);
    }, 700);
  };

  const toggleGame = (game: EventGame) => {
    const has = form.games.some((g) => g.id === game.id);
    setForm((f) => ({
      ...f,
      games: has ? f.games.filter((g) => g.id !== game.id) : [...f.games, { ...game, joined: true }],
    }));
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('ev.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('ev.sub')}</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('ev.add')}
        </button>
      </div>

      {/* events */}
      <ul className="space-y-3">
        {events.items.map((e) => {
          const HIcon = healthIcon[e.linkHealth] ?? CheckCircle2;
          return (
            <li key={e.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-[14px] font-bold text-[var(--ink)]">{e.title}</h3>
                    <Badge tone={e.published ? 'good' : 'neutral'}>
                      {e.published ? t('ev.live') : t('ev.draft')}
                    </Badge>
                    <Badge tone={healthTone[e.linkHealth]}>
                      <HIcon className="h-3 w-3" />
                      {t(`ev.health.${e.linkHealth}` as never)}
                    </Badge>
                  </div>

                  <a
                    href={e.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex max-w-full items-center gap-1.5 truncate font-mono text-[10px] text-[var(--brand)]"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{e.url || '—'}</span>
                  </a>
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <button
                    onClick={() => checkLink(e)}
                    disabled={checking === e.id}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 text-[11px] font-bold text-[var(--dim)] disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${checking === e.id ? 'animate-spin' : ''}`} />
                    {t('ev.check')}
                  </button>
                  <button
                    onClick={() => openEdit(e)}
                    aria-label={t('tbl.edit')}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => events.remove(e.id)}
                    aria-label={t('tbl.delete')}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { icon: Radio, label: t('ev.spins'), value: String(e.spins) },
                  { icon: Coins, label: t('ev.dailyReward'), value: e.dailyReward.toLocaleString() },
                  { icon: Trophy, label: t('ev.topReward'), value: e.topReward.toLocaleString() },
                  { icon: Crown, label: t('ev.players'), value: e.players.toLocaleString() },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl bg-[var(--chip)] p-2.5">
                    <s.icon className="mb-1 h-3.5 w-3.5 text-[var(--brand)]" />
                    <div className="font-mono text-[13px] font-bold text-[var(--ink)]">{s.value}</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
                  </div>
                ))}
              </div>

              {e.games.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                    <Gamepad2 className="h-3 w-3" />
                    {t('ev.joinedGames')}
                  </span>
                  {e.games.map((g) => (
                    <span key={g.id} className="rounded-full bg-[var(--chip)] px-2.5 py-1 text-[10px] text-[var(--dim)]">
                      {g.name} · {g.provider}
                    </span>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* live ranking — read-only preview of what the event shows in-app */}
      <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
        <h2 className="mb-1 flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
          <Trophy className="h-4 w-4 text-[var(--brand)]" />
          {t('ev.ranking')}
        </h2>
        <p className="mb-4 text-[11px] text-[var(--dim)]">{t('ev.rankingSub')}</p>
        <ul className="divide-y divide-[var(--line)]">
          {seedRanks.map((r) => (
            <li key={r.uid} className="flex items-center gap-3 py-2.5">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-[12px] font-bold ${
                  r.rank === 1
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : r.rank === 2
                      ? 'bg-slate-400/15 text-slate-600 dark:text-slate-300'
                      : r.rank === 3
                        ? 'bg-orange-700/15 text-orange-700 dark:text-orange-400'
                        : 'bg-[var(--chip)] text-[var(--dim)]'
                }`}
              >
                {r.rank <= 3 ? <Medal className="h-4 w-4" /> : r.rank}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold text-[var(--ink)]">{r.name}</div>
                <div className="font-mono text-[10px] text-[var(--dim)]">uid {r.uid}</div>
              </div>
              <span className="shrink-0 font-mono text-[12px] font-bold text-[var(--ink)]">
                {r.coins.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Modal
        open={open}
        title={editing ? t('ev.edit') : t('ev.add')}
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
        <TextInput label={t('ev.titleField')} value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <TextInput label={t('ev.urlField')} value={form.url} onChange={(v) => setForm((f) => ({ ...f, url: v }))} hint={t('ev.urlHint')} />
        <div className="grid grid-cols-3 gap-3">
          <TextInput label={t('ev.spins')} type="number" value={form.spins} onChange={(v) => setForm((f) => ({ ...f, spins: Number(v) || 0 }))} />
          <TextInput label={t('ev.dailyReward')} type="number" value={form.dailyReward} onChange={(v) => setForm((f) => ({ ...f, dailyReward: Number(v) || 0 }))} />
          <TextInput label={t('ev.topReward')} type="number" value={form.topReward} onChange={(v) => setForm((f) => ({ ...f, topReward: Number(v) || 0 }))} />
        </div>

        <div className="mb-3">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('ev.gamesPicker')}
          </span>
          <div className="space-y-1.5">
            {[
              { id: 'g-1', name: 'Lucky Pool', provider: 'داخلي' },
              { id: 'g-2', name: 'Spin Wheel', provider: 'داخلي' },
              { id: 'g-3', name: 'Room Battle', provider: 'داخلي' },
              { id: 'g-4', name: 'Ludo Party', provider: 'Zego' },
            ].map((g) => {
              const on = form.games.some((x) => x.id === g.id);
              return (
                <button
                  key={g.id}
                  onClick={() => toggleGame({ ...g, joined: true })}
                  className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-bold transition-colors ${
                    on ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]' : 'border-[var(--line)] text-[var(--dim)]'
                  }`}
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  {g.name}
                  <span className="ms-auto font-mono text-[10px]">{g.provider}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-bold text-[var(--ink)]">{t('ev.publish')}</span>
        </label>
      </Modal>
    </>
  );
}
