import { useMemo, useState } from 'react';
import { Plus, Search, X, Trash2, Pencil, Image as ImageIcon } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { ImageSlot } from '../components/ImageUpload';
import { seedGiftArt, USE_KEYS, type GiftArtRow } from '../lib/settings';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

const CATEGORIES = ['أساسية', 'فاخرة', 'أسطورية', 'موسمية'];
const ANIMATIONS = ['none', 'svga', 'vap', 'gif'];

const blank = (): GiftArtRow => ({
  id: newId(), name: '', category: 'أساسية', price: 1, image: '', animation: 'none', active: true,
});

export default function GiftArt() {
  const { t } = useI18n();
  const { push } = useToast();
  const rows = useCollection<GiftArtRow>(USE_KEYS.giftArt, seedGiftArt);

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GiftArtRow | null>(null);
  const [form, setForm] = useState<GiftArtRow>(blank());
  const [confirm, setConfirm] = useState<GiftArtRow | null>(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.items.filter(
      (g) => (!q || g.name.toLowerCase().includes(q)) && (!cat || g.category === cat),
    );
  }, [rows.items, query, cat]);

  const openAdd = () => {
    setEditing(null);
    setForm(blank());
    setOpen(true);
  };

  const openEdit = (g: GiftArtRow) => {
    setEditing(g);
    setForm({ ...g });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) return push(t('form.nameRequired'), 'bad');
    if (editing) {
      rows.update(editing.id, form);
      push(t('form.updated'));
    } else {
      rows.add(form);
      push(t('form.created'));
    }
    setOpen(false);
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('ga.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('ga.sub')}</p>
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
        <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
          <option value="">{t('ga.allCats')}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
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
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {data.map((g) => (
            <li key={g.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
              <div className="relative aspect-square bg-[var(--chip)]">
                {g.image ? (
                  <img src={g.image} alt={g.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-[var(--dim)]">
                    <ImageIcon className="h-7 w-7 opacity-40" />
                  </div>
                )}
                {g.animation !== 'none' && (
                  <span className="absolute start-1.5 top-1.5 rounded-md bg-[var(--brand)] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                    {g.animation}
                  </span>
                )}
                {!g.active && (
                  <span className="absolute inset-0 grid place-items-center bg-black/55 text-[10px] font-bold text-white">
                    {t('status.inactive')}
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <h3 className="truncate text-[12px] font-bold text-[var(--ink)]">{g.name}</h3>
                <p className="mt-0.5 flex items-center justify-between text-[10px] text-[var(--dim)]">
                  <span className="truncate">{g.category}</span>
                  <span className="font-mono font-bold text-[var(--ink)]">{g.price}</span>
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    onClick={() => openEdit(g)}
                    aria-label={t('tbl.edit')}
                    className="grid h-8 flex-1 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirm(g)}
                    aria-label={t('tbl.delete')}
                    className="grid h-8 flex-1 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={open}
        title={editing ? t('ga.edit') : t('ga.add')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button onClick={save} className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white">
              {t('form.save')}
            </button>
            <button onClick={() => setOpen(false)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <ImageSlot
          label={t('ga.image')}
          url={form.image}
          aspect="1 / 1"
          onChange={(url) => setForm((f) => ({ ...f, image: url }))}
          hint={t('ga.imageHint')}
        />
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('form.name')}</span>
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={INPUT} />
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('ga.category')}</span>
          <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={INPUT}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('form.price')}</span>
          <input
            type="number"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) || 0 }))}
            className={INPUT}
          />
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('ga.animation')}</span>
          <select value={form.animation} onChange={(e) => setForm((f) => ({ ...f, animation: e.target.value }))} className={INPUT}>
            {ANIMATIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5">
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
            <button onClick={() => setConfirm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink)]">
          {t('form.deleteBody')} <strong>{confirm?.name}</strong>؟
        </p>
      </Modal>
    </>
  );
}
