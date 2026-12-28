import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { PageHead, Badge } from '../components/ui';
import { Modal, Field } from '../components/Modal';
import DataTable, { type Column } from '../components/DataTable';

export interface AdminRow extends Record<string, unknown> {
  name: string;
  email: string;
  role: string;
  lastActive: string;
  active: boolean;
}

const ROLES = ['super', 'moderator', 'support'];

const seed: AdminRow[] = [
  { name: 'Admin', email: 'admin@ahla.live', role: 'super', lastActive: 'now', active: true },
  { name: 'منة الله', email: 'menna@ahla.live', role: 'moderator', lastActive: '2h ago', active: true },
  { name: 'Omar H.', email: 'omar@ahla.live', role: 'moderator', lastActive: 'yesterday', active: true },
  { name: 'Rania A.', email: 'rania@ahla.live', role: 'support', lastActive: '3d ago', active: false },
];

export default function Admins() {
  const { t } = useI18n();
  const { push } = useToast();

  const [rows, setRows] = useState<AdminRow[]>(seed);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRow | null>(null);
  const [form, setForm] = useState<AdminRow>({
    name: '',
    email: '',
    role: 'moderator',
    lastActive: 'now',
    active: true,
  });
  const [confirm, setConfirm] = useState<AdminRow | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', email: '', role: 'moderator', lastActive: 'now', active: true });
    setOpen(true);
  };

  const openEdit = (a: AdminRow) => {
    setEditing(a);
    setForm({ ...a });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) {
      push(t('form.nameRequired'), 'bad');
      return;
    }
    if (editing) {
      setRows((s) => s.map((a) => (a.email === editing.email ? form : a)));
      push(t('form.updated'));
    } else {
      setRows((s) => [form, ...s]);
      push(t('form.created'));
    }
    setOpen(false);
  };

  const remove = () => {
    if (!confirm) return;
    setRows((s) => s.filter((a) => a.email !== confirm.email));
    push(t('form.deleted'), 'bad');
    setConfirm(null);
  };

  const columns: Column<AdminRow>[] = [
    {
      key: 'name',
      label: t('tbl.user'),
      sortable: true,
      render: (a) => (
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-indigo-500/70 to-violet-500/70 text-[10px] font-bold text-white">
            {(a.name.trim().charAt(0) || '?').toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold">{a.name}</div>
            <div className="truncate text-[10px] text-[var(--dim)]">{a.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: t('filter.role'),
      sortable: true,
      render: (a) => (
        <Badge tone={a.role === 'super' ? 'brand' : a.role === 'moderator' ? 'good' : 'neutral'}>
          {a.role}
        </Badge>
      ),
    },
    { key: 'lastActive', label: t('form.lastActive'), sortable: true },
    {
      key: 'active',
      label: t('tbl.status'),
      render: (a) => (
        <Badge tone={a.active ? 'good' : 'neutral'}>
          {a.active ? t('status.active') : t('status.inactive')}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHead
        title={t('page.admins.title')}
        sub={t('page.admins.sub')}
        right={
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            {t('add.new')}
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={rows as unknown as Record<string, unknown>[]}
        searchKeys={['name', 'email']}
        titleKey={'name' as keyof Record<string, unknown>}
        onEdit={(a) => openEdit(a as unknown as AdminRow)}
        onDelete={(a) => setConfirm(a as unknown as AdminRow)}
        pageSize={8}
      />

      <Modal
        open={open}
        title={editing ? t('form.editAdmin') : t('form.addAdmin')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={save}
              className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-xs font-bold text-white"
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
        <Field label={t('form.name')} value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
        <Field
          label={t('form.email')}
          type="email"
          value={form.email}
          onChange={(v) => setForm((f) => ({ ...f, email: v }))}
        />
        <Field
          label={t('form.role')}
          type="select"
          options={ROLES}
          value={form.role}
          onChange={(v) => setForm((f) => ({ ...f, role: v }))}
        />
        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-semibold text-[var(--ink)]">{t('form.enabled')}</span>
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
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)] hover:text-[var(--ink)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[var(--ink)]">
          {t('form.deleteBody')} <strong>{confirm?.name}</strong>؟
        </p>
      </Modal>
    </>
  );
}
