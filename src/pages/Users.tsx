import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { PageHead, Badge } from '../components/ui';
import { Modal, Field } from '../components/Modal';
import DataTable, { type Column } from '../components/DataTable';
import { users as seed, type UserRow } from '../lib/data';
import { formatNumber } from '../lib/format';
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

  const statusTone: Record<string, 'good' | 'warn' | 'bad' | 'neutral'> = {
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
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-indigo-500/70 to-violet-500/70 text-[10px] font-bold text-white">
            {(u.name.trim().charAt(0) || '?').toUpperCase()}
          </div>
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
      render: (u) => (
        <Badge tone={statusTone[u.status]}>{t(`status.${u.status}` as keyof Dict)}</Badge>
      ),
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
      <PageHead
        title={t('page.users.title')}
        sub={t('page.users.sub')}
        right={
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition-transform active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            {t('add.new')}
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={data as unknown as Record<string, unknown>[]}
        searchKeys={['name', 'email', 'uid', 'country']}
        titleKey={'name' as keyof Record<string, unknown>}
        onEdit={(r) => openEdit(r as unknown as UserRow)}
        onDelete={(r) => setConfirm(r as unknown as UserRow)}
        filters={[
          {
            label: t('filter.status'),
            options: STATUSES,
            value: status,
            onChange: setStatus,
          },
          { label: t('filter.country'), options: countries, value: country, onChange: setCountry },
        ]}
      />

      {/* add / edit */}
      <Modal
        open={open}
        title={editing ? t('form.editUser') : t('form.addUser')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={save}
              className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20"
            >
              {t('form.save')}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)] hover:text-[var(--ink)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <Field
          label={t('form.name')}
          value={form.name}
          onChange={(v) => setForm((f) => ({ ...f, name: v }))}
        />
        <Field
          label="Email"
          type="email"
          value={form.email}
          onChange={(v) => setForm((f) => ({ ...f, email: v }))}
        />
        <Field
          label={t('tbl.id')}
          value={form.uid}
          onChange={(v) => setForm((f) => ({ ...f, uid: v }))}
        />
        <Field
          label={t('tbl.country')}
          value={form.country}
          onChange={(v) => setForm((f) => ({ ...f, country: v }))}
        />
        <Field
          label={t('tbl.level')}
          type="number"
          value={String(form.level)}
          onChange={(v) => setForm((f) => ({ ...f, level: Number(v) || 0 }))}
        />
        <Field
          label={t('tbl.coins')}
          type="number"
          value={String(form.coins)}
          onChange={(v) => setForm((f) => ({ ...f, coins: Number(v) || 0 }))}
        />
        <Field
          label={t('tbl.status')}
          type="select"
          options={STATUSES}
          value={form.status}
          onChange={(v) => setForm((f) => ({ ...f, status: v as UserRow['status'] }))}
        />

        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            checked={form.vip}
            onChange={(e) => setForm((f) => ({ ...f, vip: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-semibold text-[var(--ink)]">{t('status.vip')}</span>
        </label>
      </Modal>

      {/* delete confirmation */}
      <Modal
        open={!!confirm}
        title={t('form.confirmDelete')}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button
              onClick={remove}
              className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
            >
              {t('form.delete')}
            </button>
            <button
              onClick={() => setConfirm(null)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)] hover:text-[var(--ink)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[var(--ink)]">
          {t('form.deleteBody')}{' '}
          <strong>{confirm?.name || confirm?.uid}</strong>؟
        </p>
      </Modal>
    </>
  );
}
