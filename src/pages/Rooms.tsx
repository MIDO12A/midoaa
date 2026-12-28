import { useMemo, useState } from 'react';
import {
  Plus, Search, X, Trash2, Pencil, Pin, PinOff, Lock, Unlock, Headphones, Eye,
  Mic, MicOff, Gift as GiftIcon, Clock, Users, Radio,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { ImageSlot, TextInput } from '../components/ImageUpload';
import { Badge } from '../components/ui';
import { seedRooms, ROOM_CATEGORIES, type RoomRow, type RoomSeat } from '../lib/rooms';
import { avatarTint, initials } from '../lib/format';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

const blank = (): RoomRow => ({
  id: newId(),
  name: '',
  host: '',
  hostId: '',
  roomNo: String(100000000 + Math.floor(Math.random() * 899999999)),
  image: '',
  background: '',
  category: 'عامة',
  listeners: 0,
  status: 'live',
  pinned: false,
  locked: false,
  password: '',
  country: '',
  createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  seats: [],
  gifts: [],
});

/** The room inspector — what an admin sees to follow a live room. */
function RoomViewer({ room, onClose }: { room: RoomRow; onClose: () => void }) {
  const { t } = useI18n();
  const totalGiftCoins = room.gifts.reduce((s, g) => s + g.coins * g.count, 0);
  const occupied = room.seats.filter((s) => s.userId).length;
  const muted = room.seats.filter((s) => s.userId && s.muted).length;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div className="anim-up relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:max-w-2xl sm:rounded-2xl">
        {/* header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${room.status === 'live' ? 'bg-emerald-500' : 'bg-[var(--dim)]'}`} />
              <h2 className="truncate text-sm font-bold text-[var(--ink)]">{room.name}</h2>
              <Badge tone={room.status === 'live' ? 'good' : 'neutral'}>
                {room.status === 'live' ? t('status.live') : t('status.inactive')}
              </Badge>
            </div>
            <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--dim)]">
              ID {room.roomNo} · {room.host} ({room.hostId})
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label={t('close')}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--dim)] transition-colors hover:bg-[var(--chip)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="scroll-thin flex-1 overflow-y-auto p-4">
          {/* live stats */}
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Users, label: t('rm.listeners'), value: room.listeners.toLocaleString(), tone: 'text-sky-600 dark:text-sky-400' },
              { icon: Radio, label: t('rm.onMic'), value: `${occupied}/${room.seats.length || 0}`, tone: 'text-emerald-600 dark:text-emerald-400' },
              { icon: MicOff, label: t('rm.muted'), value: String(muted), tone: 'text-amber-600 dark:text-amber-400' },
              { icon: GiftIcon, label: t('rm.giftValue'), value: totalGiftCoins.toLocaleString(), tone: 'text-violet-600 dark:text-violet-400' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-[var(--line)] bg-[var(--chip)] p-3">
                <s.icon className={`mb-1.5 h-4 w-4 ${s.tone}`} />
                <div className="font-mono text-[15px] font-bold text-[var(--ink)]">{s.value}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
              </div>
            ))}
          </div>

          {/* room artwork */}
          {(room.image || room.background) && (
            <div className="mb-4 grid grid-cols-2 gap-3">
              {room.image && (
                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('rm.image')}</p>
                  <img src={room.image} alt="" className="aspect-square w-full rounded-xl object-cover" />
                </div>
              )}
              {room.background && (
                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('rm.background')}</p>
                  <img src={room.background} alt="" className="aspect-square w-full rounded-xl object-cover" />
                </div>
              )}
            </div>
          )}

          {/* mic seats */}
          <h3 className="mb-2 flex items-center gap-2 text-[12px] font-bold text-[var(--ink)]">
            <Mic className="h-3.5 w-3.5 text-[var(--dim)]" />
            {t('rm.seats')}
          </h3>
          <ul className="mb-4 space-y-2">
            {room.seats.length === 0 && (
              <p className="rounded-xl border border-dashed border-[var(--line)] py-6 text-center text-[11px] text-[var(--dim)]">
                {t('tbl.none')}
              </p>
            )}
            {room.seats.map((s: RoomSeat) => (
              <li
                key={s.index}
                className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-2.5"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[var(--chip)] font-mono text-[10px] font-bold text-[var(--dim)]">
                  {s.index}
                </span>
                {s.userId ? (
                  <>
                    <span
                      style={{ background: avatarTint(s.userName) }}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                    >
                      {initials(s.userName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-bold text-[var(--ink)]">{s.userName}</div>
                      <div className="font-mono text-[10px] text-[var(--dim)]">{s.userId}</div>
                    </div>
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                        s.muted ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      }`}
                      title={s.muted ? t('rm.muted') : t('rm.speaking')}
                    >
                      {s.muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] text-[var(--dim)]">
                    {s.locked ? t('rm.seatLocked') : t('rm.seatEmpty')}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {/* gifts inside the room */}
          <h3 className="mb-2 flex items-center gap-2 text-[12px] font-bold text-[var(--ink)]">
            <GiftIcon className="h-3.5 w-3.5 text-[var(--dim)]" />
            {t('rm.giftsSent')}
          </h3>
          {room.gifts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--line)] py-6 text-center text-[11px] text-[var(--dim)]">
              {t('rm.noGifts')}
            </p>
          ) : (
            <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
              {room.gifts.map((g) => (
                <li key={g.id} className="flex items-center gap-3 p-3">
                  <span className="text-lg">{g.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] text-[var(--ink)]">
                      {g.from} → {g.to}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--dim)]">
                      {g.gift} × {g.count} · {g.coins.toLocaleString()} {t('lv.coins')} · {g.at}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-[var(--dim)]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {room.createdAt}
            </span>
            <span>{room.category} · {room.country}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Rooms() {
  const { t } = useI18n();
  const { push } = useToast();
  const rooms = useCollection<RoomRow>('data:rooms', seedRooms);

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RoomRow | null>(null);
  const [form, setForm] = useState<RoomRow>(blank());
  const [confirm, setConfirm] = useState<RoomRow | null>(null);
  const [viewing, setViewing] = useState<RoomRow | null>(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rooms.items.filter(
      (r) =>
        (!q ||
          r.name.toLowerCase().includes(q) ||
          r.host.toLowerCase().includes(q) ||
          r.roomNo.includes(q)) &&
        (!cat || r.category === cat) &&
        (!status || r.status === status),
    );
    // pinned rooms float to the top, then by listener count.
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.listeners - a.listeners);
  }, [rooms.items, query, cat, status]);

  const openAdd = () => {
    setEditing(null);
    setForm(blank());
    setOpen(true);
  };

  const openEdit = (r: RoomRow) => {
    setEditing(r);
    setForm({ ...r });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) return push(t('form.nameRequired'), 'bad');
    if (editing) {
      rooms.update(editing.id, form);
      push(t('form.updated'));
    } else {
      rooms.add(form);
      push(t('form.created'));
    }
    setOpen(false);
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('nav.rooms')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('rm.sub')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="good">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {rooms.items.filter((r) => r.status === 'live').length} {t('status.live')}
          </Badge>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            {t('add.new')}
          </button>
        </div>
      </div>

      {/* filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('tbl.searchPh')}
            aria-label={t('tbl.searchPh')}
            className={`${INPUT} ps-9 pe-8`}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label={t('close')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--dim)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
          <option value="">{t('rm.allCats')}</option>
          {ROOM_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
          <option value="">{t('filter.status')}: {t('filter.all')}</option>
          <option value="live">{t('status.live')}</option>
          <option value="closed">{t('status.inactive')}</option>
        </select>

        <span className="ms-auto text-[11px] text-[var(--dim)]">
          {data.length} {t('tbl.items')}
        </span>
      </div>

      {data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--line)] py-16 text-center text-xs text-[var(--dim)]">
          {t('tbl.none')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((r) => (
            <li key={r.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
              <div className="relative aspect-[16/9] bg-[var(--chip)]">
                {r.image ? (
                  <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                ) : (
                  <div
                    className="grid h-full place-items-center"
                    style={{ background: `linear-gradient(135deg, ${r.background ? 'transparent' : '#6366f125'}, #8b5cf625)` }}
                  >
                    <Radio className="h-8 w-8 text-[var(--brand)] opacity-50" />
                  </div>
                )}
                {r.background && <img src={r.background} alt="" className="absolute inset-0 h-full w-full object-cover" />}

                <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      r.status === 'live' ? 'bg-emerald-500 text-white' : 'bg-black/60 text-white'
                    }`}
                  >
                    {r.status === 'live' ? t('status.live') : t('status.inactive')}
                  </span>
                  <div className="flex gap-1">
                    {r.pinned && (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--brand)] text-white" title={t('rm.pinned')}>
                        <Pin className="h-3 w-3" />
                      </span>
                    )}
                    {r.locked && (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-500 text-white" title={t('rm.locked')}>
                        <Lock className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>

                <span className="absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  <Headphones className="h-3 w-3" />
                  {r.listeners.toLocaleString()}
                </span>
              </div>

              <div className="p-3.5">
                <h3 className="truncate text-[13px] font-bold text-[var(--ink)]">{r.name}</h3>
                <p className="mt-0.5 truncate text-[11px] text-[var(--dim)]">
                  {r.host} · {r.category}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[var(--dim)]">ID {r.roomNo}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setViewing(r)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--brand)] px-2.5 text-[11px] font-bold text-white"
                  >
                    <Eye className="h-3 w-3" />
                    {t('rm.watch')}
                  </button>
                  <button
                    onClick={() => rooms.update(r.id, { ...r, pinned: !r.pinned })}
                    aria-label={t('rm.pin')}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--dim)]"
                  >
                    {r.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => rooms.update(r.id, { ...r, locked: !r.locked })}
                    aria-label={t('rm.lock')}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--dim)]"
                  >
                    {r.locked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => openEdit(r)}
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
      )}

      {/* add / edit */}
      <Modal
        open={open}
        title={editing ? t('form.editRoom') : t('form.addRoom')}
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
          label={t('rm.image')}
          url={form.image}
          aspect="16 / 9"
          onChange={(url) => setForm((f) => ({ ...f, image: url }))}
        />
        <ImageSlot
          label={t('rm.background')}
          url={form.background}
          aspect="16 / 9"
          onChange={(url) => setForm((f) => ({ ...f, background: url }))}
          hint={t('rm.bgHint')}
        />
        <TextInput label={t('rm.name')} value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
        <TextInput label={t('rm.host')} value={form.host} onChange={(v) => setForm((f) => ({ ...f, host: v }))} />
        <TextInput label={t('rm.hostId')} value={form.hostId} onChange={(v) => setForm((f) => ({ ...f, hostId: v }))} />
        <TextInput label={t('rm.roomNo')} value={form.roomNo} onChange={(v) => setForm((f) => ({ ...f, roomNo: v }))} hint={t('rm.roomNoHint')} />
        <TextInput label={t('rm.country')} value={form.country} onChange={(v) => setForm((f) => ({ ...f, country: v }))} />

        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('rm.category')}
          </span>
          <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={INPUT}>
            {ROOM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <TextInput
          label={t('form.listeners')}
          type="number"
          value={form.listeners}
          onChange={(v) => setForm((f) => ({ ...f, listeners: Number(v) || 0 }))}
        />
        <TextInput
          label={t('rm.password')}
          value={form.password}
          onChange={(v) => setForm((f) => ({ ...f, password: v }))}
          hint={t('rm.passwordHint')}
        />

        <div className="space-y-2 pt-1">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))}
              className="h-4 w-4 accent-indigo-600"
            />
            <span className="text-xs font-bold text-[var(--ink)]">{t('rm.pinned')}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.locked}
              onChange={(e) => setForm((f) => ({ ...f, locked: e.target.checked }))}
              className="h-4 w-4 accent-indigo-600"
            />
            <span className="text-xs font-bold text-[var(--ink)]">{t('rm.locked')}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.status === 'live'}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.checked ? 'live' : 'closed' }))}
              className="h-4 w-4 accent-indigo-600"
            />
            <span className="text-xs font-bold text-[var(--ink)]">{t('status.live')}</span>
          </label>
        </div>
      </Modal>

      {/* delete */}
      <Modal
        open={!!confirm}
        title={t('form.confirmDelete')}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (confirm) rooms.remove(confirm.id);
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
          {t('form.deleteBody')} <strong>{confirm?.name}</strong>؟
        </p>
      </Modal>

      {viewing && <RoomViewer room={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
