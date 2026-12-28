import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { Badge } from '../components/ui';
import { Modal, Field } from '../components/Modal';
import DataTable, { type Column } from '../components/DataTable';
import { users as seed, type UserRow } from '../lib/data';
import { formatNumber, avatarTint, initials } from '../lib/format';
import type { Dict } from '../lib/i18n';

const STATUSES = ['active', 'pending', 'banned', 'inactive'];

const blank = (): UserRow => ({
  uid: String(10000 + Math.floor(Math.random() * 8999)),
  name: '',
  email: '',
  level: 1,
  country: '',
  coins: 0,
  status: 'active',
  joined: new Date().toISOString().slice(0, 10),
  vip: false,
});

export default function Users() {
  const { t, lang } = useI18n();
  const { push } = useToast();

  const [rows, setRows] = useState<UserRow[]>(seed);
  const [status, setStatus] = useState('');
  const [country, setCountry] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [form, setForm] = useState<UserRow>(blank());
  const [confirm, setConfirm] = useState<UserRow | null>(null);

  const data = rows.filter(
    (u) => (!status || u.status === status) && (!country || u.country === country),
  );

  const tone: Record<string, 'good' | 'warn' | 'bad' | 'neutral'> = {
    active: 'good',
    pending: 'warn',
    banned: 'bad',
    inactive: 'neutral',
  };

  const openAdd = () => {
    setEditing(null);
    setForm(blank());
    setOpen(true);
  };

  const openEdit = (u: UserRow) => {
    setEditing(u);
    setForm({ ...u });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) {
      push(t('form.nameRequired'), 'bad');
      return;
    }
    if (editing) {
      setRows((s) => s.map((r) => (r.uid === editing.uid ? form : r)));
      push(t('form.updated'));
    } else {
      setRows((s) => [form, ...s]);
      push(t('form.created'));
    }
    setOpen(false);
  };

  const remove = () => {
    if (!confirm) return;
    setRows((s) => s.filter((r) => r.uid !== confirm.uid));
    push(t('form.deleted'), 'bad');
    setConfirm(null);
  };

  const columns: Column<UserRow>[] = [
    {
      key: 'name',
      label: t('tbl.user'),
      sortable: true,
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <span
            style={{ background: avatarTint(u.name || '?') }}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
          >
            {initials(u.name || '?')}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate font-semibold">
              {u.name || '—'}
              {u.vip && <Badge tone="brand">{t('status.vip')}</Badge>}
            </div>
            <div className="truncate text-[10px] text-[var(--dim)]">{u.email || '—'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'uid',
      label: t('tbl.id'),
      sortable: true,
      render: (u) => <span className="font-mono text-[11px] text-[var(--dim)]">{u.uid}</span>,
    },
    { key: 'level', label: t('tbl.level'), sortable: true },
    { key: 'country', label: t('tbl.country'), sortable: true },
    {
      key: 'coins',
      label: t('tbl.coins'),
      sortable: true,
      render: (u) => <span className="font-mono">{formatNumber(u.coins, lang)}</span>,
    },
    {
      key: 'status',
      label: t('tbl.status'),
      sortable: true,
      render: (u) => <Badge tone={tone[u.status]}>{t(`status.${u.status}` as keyof Dict)}</Badge>,
    },
    {
      key: 'joined',
      label: t('tbl.joined'),
      sortable: true,
      hideOnMobile: true,
      render: (u) => <span className="font-mono text-[11px] text-[var(--dim)]">{u.joined}</span>,
    },
  ];

  const countries = Array.from(new Set(rows.map((u) => u.country).filter(Boolean)));

  return (
    <>
      <div className="mb-4 mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('nav.users')}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--dim)]">{t('page.users.sub')}</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('add.new')}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={data as unknown as Record<string, unknown>[]}
        searchKeys={['name', 'email', 'uid', 'country']}
        titleKey={'name' as keyof Record<string, unknown>}
        onEdit={(r) => openEdit(r as unknown as UserRow)}
        onDelete={(r) => setConfirm(r as unknown as UserRow)}
        filters={[
          { label: t('filter.status'), options: STATUSES, value: status, onChange: setStatus },
          { label: t('filter.country'), options: countries, value: country, onChange: setCountry },
        ]}
      />

      <Modal
        open={open}
        title={editing ? t('form.editUser') : t('form.addUser')}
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
        <Field label={t('form.name')} value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
        <Field label={t('form.email')} type="email" value={form.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
        <Field label={t('form.uid')} value={form.uid} onChange={(v) => setForm((f) => ({ ...f, uid: v }))} />
        <Field label={t('form.country')} value={form.country} onChange={(v) => setForm((f) => ({ ...f, country: v }))} />
        <Field label={t('form.level')} type="number" value={String(form.level)} onChange={(v) => setForm((f) => ({ ...f, level: Number(v) || 0 }))} />
        <Field label={t('form.coins')} type="number" value={String(form.coins)} onChange={(v) => setForm((f) => ({ ...f, coins: Number(v) || 0 }))} />
        <Field label={t('form.status')} type="select" options={STATUSES} value={form.status} onChange={(v) => setForm((f) => ({ ...f, status: v as UserRow['status'] }))} />
        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input type="checkbox" checked={form.vip} onChange={(e) => setForm((f) => ({ ...f, vip: e.target.checked }))} className="h-4 w-4 accent-indigo-600" />
          <span className="text-xs font-semibold text-[var(--ink)]">{t('form.vip')}</span>
        </label>
      </Modal>

      <Modal
        open={!!confirm}
        title={t('form.confirmDelete')}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button onClick={remove} className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white">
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
          {t('form.deleteBody')} <strong>{confirm?.name || confirm?.uid}</strong>؟
        </p>
      </Modal>
    </>
  );
}
