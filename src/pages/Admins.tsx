import { useState } from 'react';
import { Plus, Trash2, Pencil, Shield, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { Badge } from '../components/ui';
import { seedAdmins, USE_KEYS, ROLES, PERMISSIONS, type AdminRow } from '../lib/settings';
import { avatarTint, initials } from '../lib/format';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

const blank = (): AdminRow => ({
  id: newId(), name: '', email: '', role: 'moderator', permissions: [], active: true, lastActive: '—',
});

const roleLabel: Record<string, string> = {
  super: 'مشرف أعلى',
  moderator: 'مشرف',
  support: 'دعم',
  viewer: 'مشاهد',
};

export default function Admins() {
  const { t } = useI18n();
  const { push } = useToast();
  const rows = useCollection<AdminRow>(USE_KEYS.admins, seedAdmins);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRow | null>(null);
  const [form, setForm] = useState<AdminRow>(blank());
  const [confirm, setConfirm] = useState<AdminRow | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(blank());
    setOpen(true);
  };

  const openEdit = (a: AdminRow) => {
    setEditing(a);
    setForm({ ...a });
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

  const togglePerm = (id: string) =>
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(id)
        ? f.permissions.filter((p) => p !== id)
        : [...f.permissions, id],
    }));

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('adm.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('adm.sub')}</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('add.new')}
        </button>
      </div>

      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {rows.items.map((a) => (
          <li key={a.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="flex items-start gap-3">
              <span
                style={{ background: avatarTint(a.name) }}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white"
              >
                {initials(a.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-[13px] font-bold text-[var(--ink)]">{a.name}</h3>
                  <Badge tone={a.role === 'super' ? 'brand' : a.role === 'moderator' ? 'good' : 'neutral'}>
                    {roleLabel[a.role] ?? a.role}
                  </Badge>
                  {!a.active && <Badge tone="bad">{t('status.inactive')}</Badge>}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[var(--dim)]">{a.email}</p>
                <p className="mt-1 font-mono text-[10px] text-[var(--dim)]">
                  {t('adm.lastActive')}: {a.lastActive}
                </p>

                <div className="mt-2 flex flex-wrap gap-1">
                  {a.permissions.includes('*') ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand)]/10 px-2 py-0.5 text-[10px] font-bold text-[var(--brand)]">
                      <Shield className="h-3 w-3" /> {t('adm.allPerms')}
                    </span>
                  ) : a.permissions.length === 0 ? (
                    <span className="text-[10px] text-[var(--dim)]">{t('adm.noPerms')}</span>
                  ) : (
                    a.permissions.map((p) => (
                      <span key={p} className="rounded-full bg-[var(--chip)] px-2 py-0.5 text-[10px] text-[var(--dim)]">
                        {PERMISSIONS.find((x) => x.id === p)?.label ?? p}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => openEdit(a)}
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] text-[11px] font-bold text-[var(--brand)]"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t('tbl.edit')}
              </button>
              <button
                onClick={() => setConfirm(a)}
                aria-label={t('tbl.delete')}
                className="grid h-9 w-11 shrink-0 place-items-center rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={open}
        title={editing ? t('adm.edit') : t('adm.add')}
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
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('form.name')}</span>
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={INPUT} />
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('form.email')}</span>
          <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className={INPUT} />
        </label>
        <label className="mb-3 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">{t('adm.role')}</span>
          <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className={INPUT}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {roleLabel[r] ?? r}
              </option>
            ))}
          </select>
        </label>

        <div className="mb-3">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('adm.perms')}
          </span>
          <div className="flex flex-wrap gap-2">
            {PERMISSIONS.map((p) => {
              const on = form.permissions.includes(p.id) || form.permissions.includes('*');
              return (
                <button
                  key={p.id}
                  onClick={() => togglePerm(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                    on ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]' : 'border-[var(--line)] text-[var(--dim)]'
                  }`}
                >
                  {p.label}
                  {on && <Check className="h-3 w-3" />}
                </button>
              );
            })}
          </div>
        </div>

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
