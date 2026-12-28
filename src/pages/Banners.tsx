import { useMemo, useState } from 'react';
import { Plus, Search, X, Trash2, Pencil, Eye, EyeOff, ArrowUp, ArrowDown } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { ImageSlot } from '../components/ImageUpload';
import { seedBanners, USE_KEYS, type BannerRow } from '../lib/settings';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

const blank = (order: number): BannerRow => ({
  id: newId(),
  title: '',
  placement: 'الرئيسية',
  link: '',
  image: '',
  active: true,
  order,
  start: '',
  end: '',
});

export default function Banners() {
  const { t } = useI18n();
  const { push } = useToast();
  const rows = useCollection<BannerRow>(USE_KEYS.banners, seedBanners);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BannerRow | null>(null);
  const [form, setForm] = useState<BannerRow>(blank(1));
  const [confirm, setConfirm] = useState<BannerRow | null>(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? rows.items.filter((r) => r.title.toLowerCase().includes(q) || r.placement.toLowerCase().includes(q))
      : rows.items;
    return [...list].sort((a, b) => a.order - b.order);
  }, [rows.items, query]);

  const openAdd = () => {
    setEditing(null);
    setForm(blank(rows.items.length + 1));
    setOpen(true);
  };

  const openEdit = (r: BannerRow) => {
    setEditing(r);
    setForm({ ...r });
    setOpen(true);
  };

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

  const move = (row: BannerRow, dir: -1 | 1) => {
    const next = row.order + dir;
    const other = rows.items.find((x) => x.order === next);
    rows.setItems((s) =>
      s.map((x) => {
        if (x.id === row.id) return { ...x, order: next };
        if (other && x.id === other.id) return { ...x, order: row.order };
        return x;
      }),
    );
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('ban.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('ban.sub')}</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('add.new')}
        </button>
      </div>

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
              <div className="relative aspect-[16/7] bg-[var(--chip)]">
                {r.image ? (
                  <img src={r.image} alt={r.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-[11px] text-[var(--dim)]">
                    {t('up.noImage')}
                  </div>
                )}
                <span
                  className={`absolute end-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    r.active ? 'bg-emerald-500 text-white' : 'bg-black/60 text-white'
                  }`}
                >
                  {r.active ? t('status.active') : t('status.inactive')}
                </span>
                <span className="absolute start-2 top-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  #{r.order}
                </span>
              </div>

              <div className="p-3.5">
                <h3 className="truncate text-[13px] font-bold text-[var(--ink)]">{r.title}</h3>
                <p className="mt-0.5 truncate text-[11px] text-[var(--dim)]">
                  {r.placement}
                  {r.link && ` · ${r.link}`}
                </p>
                {(r.start || r.end) && (
                  <p className="mt-1 font-mono text-[10px] text-[var(--dim)]">
                    {r.start || '—'} → {r.end || '—'}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => openEdit(r)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--brand)]"
                  >
                    <Pencil className="h-3 w-3" />
                    {t('tbl.edit')}
                  </button>
                  <button
                    onClick={() => rows.update(r.id, { ...r, active: !r.active })}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--dim)]"
                  >
                    {r.active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {r.active ? t('ban.hide') : t('ban.show')}
                  </button>
                  <button
                    onClick={() => move(r, -1)}
                    aria-label={t('ban.up')}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--line)] text-[var(--dim)]"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => move(r, 1)}
                    aria-label={t('ban.down')}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--line)] text-[var(--dim)]"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setConfirm(r)}
                    aria-label={t('tbl.delete')}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        title={editing ? t('ban.edit') : t('ban.add')}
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
          label={t('ban.image')}
          url={form.image}
          aspect="16 / 7"
          onChange={(url) => setForm((f) => ({ ...f, image: url }))}
          hint={t('ban.imageHint')}
        />
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('ban.titleField')}
          </span>
          <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={INPUT} />
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('ban.placement')}
          </span>
          <select
            value={form.placement}
            onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value }))}
            className={INPUT}
          >
            {['الرئيسية', 'المتجر', 'شاشة الدخول', 'الغرف', 'الملف الشخصي'].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('ban.link')}
          </span>
          <input value={form.link} onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))} className={INPUT} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
              {t('ban.start')}
            </span>
            <input
              type="date"
              value={form.start}
              onChange={(e) => setForm((f) => ({ ...f, start: e.target.value }))}
              className={INPUT}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
              {t('ban.end')}
            </span>
            <input
              type="date"
              value={form.end}
              onChange={(e) => setForm((f) => ({ ...f, end: e.target.value }))}
              className={INPUT}
            />
          </label>
        </div>
        <label className="mt-3 flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-bold text-[var(--ink)]">{t('ban.active')}</span>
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
