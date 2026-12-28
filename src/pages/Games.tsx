import { useMemo, useState } from 'react';
import {
  Plus, Search, X, Trash2, Pencil, Gamepad2, CalendarDays, FileText, Users2, Coins, Trophy,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { ImageSlot, TextInput } from '../components/ImageUpload';
import { Badge } from '../components/ui';
import { seedGames, seedEvents, seedPolicies, EVENT_KINDS, type GameRow, type EventRow, type PolicyRow } from '../lib/games';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

export default function Games() {
  const { t } = useI18n();
  const { push } = useToast();
  const [tab, setTab] = useState<'games' | 'events' | 'policies'>('games');

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('gm.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('gm.sub')}</p>
        </div>
      </div>

      <div className="no-bar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {([
          { id: 'games', label: t('gm.gamesTab'), icon: Gamepad2 },
          { id: 'events', label: t('gm.eventsTab'), icon: CalendarDays },
          { id: 'policies', label: t('gm.policiesTab'), icon: FileText },
        ] as const).map((x) => (
          <button
            key={x.id}
            onClick={() => setTab(x.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-[12px] font-bold transition-colors ${
              tab === x.id ? 'bg-[var(--brand)] text-white' : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)]'
            }`}
          >
            <x.icon className="h-3.5 w-3.5" />
            {x.label}
          </button>
        ))}
      </div>

      {tab === 'games' && <GamesTab push={push} t={t} />}
      {tab === 'events' && <EventsTab push={push} t={t} />}
      {tab === 'policies' && <PoliciesTab push={push} t={t} />}
    </>
  );
}

/* ---------------- games ---------------- */

function GamesTab({ t, push }: { t: (k: never) => string; push: (s: string, tone?: 'good' | 'bad' | 'info') => void }) {
  const games = useCollection<GameRow>('data:games', seedGames);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GameRow | null>(null);
  const [form, setForm] = useState<GameRow>(blankGame());
  const [confirm, setConfirm] = useState<GameRow | null>(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? games.items.filter((g) => g.name.toLowerCase().includes(q) || g.provider.toLowerCase().includes(q)) : games.items;
  }, [games.items, query]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('tbl.searchPh' as never)}
            aria-label={t('tbl.searchPh' as never)}
            className={`${INPUT} ps-9 pe-8`}
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label={t('close' as never)} className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--dim)]">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm(blankGame());
            setOpen(true);
          }}
          className="ms-auto inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          {t('gm.addGame' as never)}
        </button>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((g) => (
          <li key={g.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            <div className="relative aspect-[16/9] bg-[var(--chip)]">
              {g.image ? (
                <img src={g.image} alt={g.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center">
                  <Gamepad2 className="h-8 w-8 text-[var(--brand)] opacity-40" />
                </div>
              )}
              <span className={`absolute end-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${g.active ? 'bg-emerald-500 text-white' : 'bg-black/60 text-white'}`}>
                {g.active ? t('status.active' as never) : t('status.inactive' as never)}
              </span>
            </div>
            <div className="p-3.5">
              <h3 className="truncate text-[13px] font-bold text-[var(--ink)]">{g.name}</h3>
              <p className="mt-0.5 truncate text-[11px] text-[var(--dim)]">{g.provider} · {g.durationMin} {t('gm.min' as never)}</p>
              <div className="mt-2 flex items-center gap-3 text-[11px] text-[var(--dim)]">
                <span className="inline-flex items-center gap-1"><Users2 className="h-3 w-3" />{g.players.toLocaleString()}</span>
                <span className="inline-flex items-center gap-1"><Coins className="h-3 w-3" />{g.entryFee.toLocaleString()}</span>
              </div>
              <div className="mt-3 flex gap-1.5">
                <button
                  onClick={() => games.update(g.id, { ...g, active: !g.active })}
                  className="min-h-9 flex-1 rounded-lg border border-[var(--line)] text-[11px] font-bold text-[var(--dim)]"
                >
                  {g.active ? t('gm.disable' as never) : t('gm.enable' as never)}
                </button>
                <button
                  onClick={() => {
                    setEditing(g);
                    setForm({ ...g });
                    setOpen(true);
                  }}
                  aria-label={t('tbl.edit' as never)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setConfirm(g)}
                  aria-label={t('tbl.delete' as never)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={open}
        title={editing ? t('gm.editGame' as never) : t('gm.addGame' as never)}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={() => {
                if (!form.name.trim()) return push(t('form.nameRequired' as never), 'bad');
                if (editing) {
                  games.update(editing.id, form);
                  push(t('form.updated' as never));
                } else {
                  games.add(form);
                  push(t('form.created' as never));
                }
                setOpen(false);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save' as never)}
            </button>
            <button onClick={() => setOpen(false)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel' as never)}
            </button>
          </>
        }
      >
        <ImageSlot label={t('gm.image' as never)} url={form.image} aspect="16 / 9" onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        <TextInput label={t('gm.name' as never)} value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
        <TextInput label={t('gm.provider' as never)} value={form.provider} onChange={(v) => setForm((f) => ({ ...f, provider: v }))} />
        <TextInput label={t('gm.entryFee' as never)} type="number" value={form.entryFee} onChange={(v) => setForm((f) => ({ ...f, entryFee: Number(v) || 0 }))} />
        <TextInput label={t('gm.duration' as never)} type="number" value={form.durationMin} onChange={(v) => setForm((f) => ({ ...f, durationMin: Number(v) || 0 }))} />
        <TextInput label={t('gm.entry' as never)} value={form.entry} onChange={(v) => setForm((f) => ({ ...f, entry: v }))} hint={t('gm.entryHint' as never)} />
        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="h-4 w-4 accent-indigo-600" />
          <span className="text-xs font-bold text-[var(--ink)]">{t('status.active' as never)}</span>
        </label>
      </Modal>

      <Modal
        open={!!confirm}
        title={t('form.confirmDelete' as never)}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (confirm) games.remove(confirm.id);
                push(t('form.deleted' as never), 'bad');
                setConfirm(null);
              }}
              className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
            >
              {t('form.delete' as never)}
            </button>
            <button onClick={() => setConfirm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel' as never)}
            </button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink)]">{t('form.deleteBody' as never)} <strong>{confirm?.name}</strong>؟</p>
      </Modal>
    </>
  );
}

/* ---------------- events ---------------- */

function EventsTab({ t, push }: { t: (k: never) => string; push: (s: string, tone?: 'good' | 'bad' | 'info') => void }) {
  const events = useCollection<EventRow>('data:events', seedEvents);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<EventRow | null>(null);
  const [form, setForm] = useState<EventRow>(blankEvent());

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => {
            setEditing(null);
            setForm(blankEvent());
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          {t('gm.addEvent' as never)}
        </button>
      </div>

      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {events.items.map((e) => (
          <li key={e.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="flex items-start gap-3">
              {e.image ? (
                <img src={e.image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                  <Trophy className="h-6 w-6" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-[14px] font-bold text-[var(--ink)]">{e.title}</h3>
                  <Badge tone={e.active ? 'good' : 'neutral'}>{e.kind}</Badge>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-[var(--dim)]">{e.start || '—'} → {e.end || '—'}</p>
                <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-[var(--dim)]">
                  <span className="inline-flex items-center gap-1"><Users2 className="h-3 w-3" />{e.joined.toLocaleString()}</span>
                  {e.reward > 0 && <span className="inline-flex items-center gap-1"><Coins className="h-3 w-3" />{e.reward.toLocaleString()}</span>}
                </div>
              </div>
            </div>
            <div className="mt-3 flex gap-1.5">
              <button
                onClick={() => events.update(e.id, { ...e, active: !e.active })}
                className="min-h-9 flex-1 rounded-lg border border-[var(--line)] text-[11px] font-bold text-[var(--dim)]"
              >
                {e.active ? t('gm.disable' as never) : t('gm.enable' as never)}
              </button>
              <button
                onClick={() => {
                  setEditing(e);
                  setForm({ ...e });
                  setOpen(true);
                }}
                aria-label={t('tbl.edit' as never)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => events.remove(e.id)}
                aria-label={t('tbl.delete' as never)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={open}
        title={editing ? t('gm.editEvent' as never) : t('gm.addEvent' as never)}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={() => {
                if (!form.title.trim()) return push(t('form.nameRequired' as never), 'bad');
                if (editing) {
                  events.update(editing.id, form);
                  push(t('form.updated' as never));
                } else {
                  events.add(form);
                  push(t('form.created' as never));
                }
                setOpen(false);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save' as never)}
            </button>
            <button onClick={() => setOpen(false)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel' as never)}
            </button>
          </>
        }
      >
        <ImageSlot label={t('gm.image' as never)} url={form.image} aspect="16 / 9" onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        <TextInput label={t('gm.titleField' as never)} value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('gm.kind' as never)}</span>
          <select value={form.kind} onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value }))} className={INPUT}>
            {EVENT_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        <TextInput label={t('gm.reward' as never)} type="number" value={form.reward} onChange={(v) => setForm((f) => ({ ...f, reward: Number(v) || 0 }))} />
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('ban.start' as never)}</span>
            <input type="date" value={form.start} onChange={(e) => setForm((f) => ({ ...f, start: e.target.value }))} className={INPUT} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('ban.end' as never)}</span>
            <input type="date" value={form.end} onChange={(e) => setForm((f) => ({ ...f, end: e.target.value }))} className={INPUT} />
          </label>
        </div>
        <label className="mt-3 flex cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="h-4 w-4 accent-indigo-600" />
          <span className="text-xs font-bold text-[var(--ink)]">{t('status.active' as never)}</span>
        </label>
      </Modal>
    </>
  );
}

/* ---------------- policies ---------------- */

function PoliciesTab({ t, push }: { t: (k: never) => string; push: (s: string, tone?: 'good' | 'bad' | 'info') => void }) {
  const policies = useCollection<PolicyRow>('data:policies', seedPolicies);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PolicyRow | null>(null);
  const [form, setForm] = useState<PolicyRow>(blankPolicy());

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => {
            setEditing(null);
            setForm(blankPolicy());
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          {t('gm.addPolicy' as never)}
        </button>
      </div>

      <ul className="space-y-2">
        {policies.items.map((p) => (
          <li key={p.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-[var(--brand)]" />
              <h3 className="truncate text-[13px] font-bold text-[var(--ink)]">{p.title}</h3>
              {p.required && <Badge tone="brand">{t('gm.required' as never)}</Badge>}
              {!p.active && <Badge tone="neutral">{t('status.inactive' as never)}</Badge>}
              <span className="ms-auto font-mono text-[10px] text-[var(--dim)]">/{p.slug} · {p.updated}</span>
            </div>
            <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-[var(--dim)]">{p.body}</p>
            <div className="mt-3 flex gap-1.5">
              <button
                onClick={() => policies.update(p.id, { ...p, active: !p.active })}
                className="min-h-9 flex-1 rounded-lg border border-[var(--line)] text-[11px] font-bold text-[var(--dim)]"
              >
                {p.active ? t('gm.disable' as never) : t('gm.enable' as never)}
              </button>
              <button
                onClick={() => {
                  setEditing(p);
                  setForm({ ...p });
                  setOpen(true);
                }}
                aria-label={t('tbl.edit' as never)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => policies.remove(p.id)}
                aria-label={t('tbl.delete' as never)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={open}
        title={editing ? t('gm.editPolicy' as never) : t('gm.addPolicy' as never)}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={() => {
                if (!form.title.trim()) return push(t('form.nameRequired' as never), 'bad');
                if (editing) {
                  policies.update(editing.id, form);
                  push(t('form.updated' as never));
                } else {
                  policies.add(form);
                  push(t('form.created' as never));
                }
                setOpen(false);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save' as never)}
            </button>
            <button onClick={() => setOpen(false)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel' as never)}
            </button>
          </>
        }
      >
        <TextInput label={t('gm.titleField' as never)} value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <TextInput label={t('gm.slug' as never)} value={form.slug} onChange={(v) => setForm((f) => ({ ...f, slug: v }))} />
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('gm.body' as never)}</span>
          <textarea rows={6} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} className={`${INPUT} resize-none`} />
        </label>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={form.required} onChange={(e) => setForm((f) => ({ ...f, required: e.target.checked }))} className="h-4 w-4 accent-indigo-600" />
            <span className="text-xs font-bold text-[var(--ink)]">{t('gm.required' as never)}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="h-4 w-4 accent-indigo-600" />
            <span className="text-xs font-bold text-[var(--ink)]">{t('status.active' as never)}</span>
          </label>
        </div>
      </Modal>
    </>
  );
}

function blankGame(): GameRow {
  return { id: newId(), name: '', provider: 'داخلي', entryFee: 0, players: 0, durationMin: 5, image: '', entry: '', active: true };
}

function blankEvent(): EventRow {
  return { id: newId(), title: '', kind: 'موسمي', reward: 0, image: '', start: '', end: '', joined: 0, active: true };
}

function blankPolicy(): PolicyRow {
  return { id: newId(), title: '', slug: '', body: '', required: false, active: true, updated: new Date().toISOString().slice(0, 10) };
}
