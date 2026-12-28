import { useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { seedLevels, seedStore, seedNotifications, USE_KEYS, type LevelRow, type StoreRow, type NotificationRow } from '../lib/settings';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

function FieldText({ label, value, onChange, type = 'text' }: { label: string; value: string | number; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="mb-3 block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} />
    </label>
  );
}

export default function Levels() {
  const { t } = useI18n();
  const { push } = useToast();
  const levels = useCollection<LevelRow>(USE_KEYS.levels, seedLevels);
  const store = useCollection<StoreRow>(USE_KEYS.store, seedStore);
  const notes = useCollection<NotificationRow>(USE_KEYS.notifications, seedNotifications);

  const [levelForm, setLevelForm] = useState<LevelRow | null>(null);
  const [storeForm, setStoreForm] = useState<StoreRow | null>(null);
  const [noteForm, setNoteForm] = useState<NotificationRow | null>(null);

  const isNewLevel = levelForm && levelForm.id === 'new';
  const isNewStore = storeForm && storeForm.id === 'new';
  const isNewNote = noteForm && noteForm.id === 'new';

  return (
    <>
      <div className="mb-4 mt-3 sm:mt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">{t('lv.title')}</h1>
        <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('lv.sub')}</p>
      </div>

      {/* levels */}
      <section className="mb-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
        <header className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[var(--ink)]">{t('lv.levels')}</h2>
          <button
            onClick={() => setLevelForm({ id: 'new', level: 0, name: '', minCoins: 0, icon: '⭐', color: '#6366f1' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 py-2 text-[11px] font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('add.new')}
          </button>
        </header>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {levels.items.map((l) => (
            <li key={l.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-lg" style={{ background: `${l.color}22` }}>
                {l.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold text-[var(--ink)]">
                  {t('lv.level')} {l.level} · {l.name}
                </div>
                <div className="font-mono text-[10px] text-[var(--dim)]">{l.minCoins.toLocaleString()} {t('lv.coins')}</div>
              </div>
              <button onClick={() => setLevelForm(l)} aria-label={t('tbl.edit')} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--brand)]">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => levels.remove(l.id)} aria-label={t('tbl.delete')} className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 dark:text-rose-400">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* store */}
      <section className="mb-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
        <header className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[var(--ink)]">{t('lv.store')}</h2>
          <button
            onClick={() => setStoreForm({ id: 'new', title: '', coins: 0, price: 0, bonus: 0, popular: false })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 py-2 text-[11px] font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('add.new')}
          </button>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--line)]">
                {[t('lv.package'), t('lv.coins'), t('lv.price'), t('lv.bonus'), ''].map((h, i) => (
                  <th key={i} className="px-3 py-2 text-start text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {store.items.map((s) => (
                <tr key={s.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="px-3 py-2 font-semibold text-[var(--ink)]">
                    {s.title}
                    {s.popular && <span className="ms-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold text-amber-600">{t('lv.popular')}</span>}
                  </td>
                  <td className="px-3 py-2 font-mono text-[var(--ink)]">{s.coins.toLocaleString()}</td>
                  <td className="px-3 py-2 font-mono text-[var(--ink)]">${s.price}</td>
                  <td className="px-3 py-2 font-mono text-emerald-600 dark:text-emerald-400">+{s.bonus.toLocaleString()}</td>
                  <td className="px-3 py-2 text-end whitespace-nowrap">
                    <button onClick={() => setStoreForm(s)} aria-label={t('tbl.edit')} className="me-2 text-[var(--brand)]">
                      <Pencil className="inline h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => store.remove(s.id)} aria-label={t('tbl.delete')} className="text-rose-600 dark:text-rose-400">
                      <Trash2 className="inline h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* notifications */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
        <header className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[var(--ink)]">{t('lv.notifications')}</h2>
          <button
            onClick={() => setNoteForm({ id: 'new', title: '', body: '', audience: 'الجميع', sent: '', status: 'draft' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 py-2 text-[11px] font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('add.new')}
          </button>
        </header>
        <ul className="space-y-2">
          {notes.items.map((n) => (
            <li key={n.id} className="flex items-start gap-3 rounded-xl border border-[var(--line)] p-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold text-[var(--ink)]">{n.title}</div>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--dim)]">{n.body}</p>
                <div className="mt-1 font-mono text-[10px] text-[var(--dim)]">
                  {n.audience} · {n.status === 'sent' ? `${t('lv.sent')} ${n.sent}` : t('lv.draft')}
                </div>
              </div>
              <button onClick={() => setNoteForm(n)} aria-label={t('tbl.edit')} className="grid h-8 w-8 place-items-center rounded-lg text-[var(--brand)]">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => notes.remove(n.id)} aria-label={t('tbl.delete')} className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 dark:text-rose-400">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* level modal */}
      <Modal
        open={!!levelForm}
        title={t('lv.levels')}
        onClose={() => setLevelForm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (!levelForm) return;
                if (!levelForm.name.trim()) return push(t('form.nameRequired'), 'bad');
                if (isNewLevel) levels.add({ ...levelForm, id: newId() });
                else levels.update(levelForm.id, levelForm);
                push(isNewLevel ? t('form.created') : t('form.updated'));
                setLevelForm(null);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button onClick={() => setLevelForm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        {levelForm && (
          <>
            <FieldText label={t('lv.level')} type="number" value={levelForm.level} onChange={(v) => setLevelForm({ ...levelForm, level: Number(v) || 0 })} />
            <FieldText label={t('form.name')} value={levelForm.name} onChange={(v) => setLevelForm({ ...levelForm, name: v })} />
            <FieldText label={t('lv.minCoins')} type="number" value={levelForm.minCoins} onChange={(v) => setLevelForm({ ...levelForm, minCoins: Number(v) || 0 })} />
            <FieldText label={t('lv.icon')} value={levelForm.icon} onChange={(v) => setLevelForm({ ...levelForm, icon: v })} />
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('lv.color')}</span>
              <input type="color" value={levelForm.color} onChange={(e) => setLevelForm({ ...levelForm, color: e.target.value })} className="h-11 w-16 cursor-pointer rounded-xl border border-[var(--line)] bg-transparent" />
            </label>
          </>
        )}
      </Modal>

      {/* store modal */}
      <Modal
        open={!!storeForm}
        title={t('lv.store')}
        onClose={() => setStoreForm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (!storeForm) return;
                if (!storeForm.title.trim()) return push(t('form.nameRequired'), 'bad');
                if (isNewStore) store.add({ ...storeForm, id: newId() });
                else store.update(storeForm.id, storeForm);
                push(isNewStore ? t('form.created') : t('form.updated'));
                setStoreForm(null);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button onClick={() => setStoreForm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        {storeForm && (
          <>
            <FieldText label={t('lv.package')} value={storeForm.title} onChange={(v) => setStoreForm({ ...storeForm, title: v })} />
            <FieldText label={t('lv.coins')} type="number" value={storeForm.coins} onChange={(v) => setStoreForm({ ...storeForm, coins: Number(v) || 0 })} />
            <FieldText label={t('lv.price')} type="number" value={storeForm.price} onChange={(v) => setStoreForm({ ...storeForm, price: Number(v) || 0 })} />
            <FieldText label={t('lv.bonus')} type="number" value={storeForm.bonus} onChange={(v) => setStoreForm({ ...storeForm, bonus: Number(v) || 0 })} />
            <label className="flex cursor-pointer items-center gap-2.5">
              <input type="checkbox" checked={storeForm.popular} onChange={(e) => setStoreForm({ ...storeForm, popular: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
              <span className="text-xs font-bold text-[var(--ink)]">{t('lv.popular')}</span>
            </label>
          </>
        )}
      </Modal>

      {/* notification modal */}
      <Modal
        open={!!noteForm}
        title={t('lv.notifications')}
        onClose={() => setNoteForm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (!noteForm) return;
                if (!noteForm.title.trim()) return push(t('form.nameRequired'), 'bad');
                if (isNewNote) notes.add({ ...noteForm, id: newId() });
                else notes.update(noteForm.id, noteForm);
                push(isNewNote ? t('form.created') : t('form.updated'));
                setNoteForm(null);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button onClick={() => setNoteForm(null)} className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]">
              {t('form.cancel')}
            </button>
          </>
        }
      >
        {noteForm && (
          <>
            <FieldText label={t('lv.titleField')} value={noteForm.title} onChange={(v) => setNoteForm({ ...noteForm, title: v })} />
            <label className="mb-3 block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('lv.body')}</span>
              <textarea rows={3} value={noteForm.body} onChange={(e) => setNoteForm({ ...noteForm, body: e.target.value })} className={`${INPUT} resize-none`} />
            </label>
            <label className="mb-3 block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('lv.audience')}</span>
              <select value={noteForm.audience} onChange={(e) => setNoteForm({ ...noteForm, audience: e.target.value })} className={INPUT}>
                {['الجميع', 'المشترون', 'VIP', 'المضيفون'].map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </Modal>
    </>
  );
}
