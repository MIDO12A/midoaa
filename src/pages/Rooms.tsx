import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { PageHead, Badge } from '../components/ui';
import { Modal, Field } from '../components/Modal';
import DataTable, { type Column } from '../components/DataTable';
import { topRooms as seed, type RoomStat } from '../lib/data';
import type { Dict } from '../lib/i18n';

export default function Rooms() {
  const { t } = useI18n();
  const { push } = useToast();

  const [rows, setRows] = useState<RoomStat[]>(seed);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RoomStat | null>(null);
  const [form, setForm] = useState<RoomStat>({ name: '', host: '', listeners: 0, status: 'live' });
  const [confirm, setConfirm] = useState<RoomStat | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', host: '', listeners: 0, status: 'live' });
    setOpen(true);
  };

  const openEdit = (r: RoomStat) => {
    setEditing(r);
    setForm({ ...r });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) {
      push(t('form.nameRequired'), 'bad');
      return;
    }
    if (editing) {
      setRows((s) => s.map((r) => (r.name === editing.name ? form : r)));
      push(t('form.updated'));
    } else {
      setRows((s) => [form, ...s]);
      push(t('form.created'));
    }
    setOpen(false);
  };

  const remove = () => {
    if (!confirm) return;
    setRows((s) => s.filter((r) => r.name !== confirm.name));
    push(t('form.deleted'), 'bad');
    setConfirm(null);
  };

  const columns: Column<RoomStat>[] = [
    {
      key: 'name',
      label: t('tbl.room'),
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              r.status === 'live' ? 'anim-dot bg-emerald-400' : 'bg-[var(--dim)]'
            }`}
          />
          <span className="truncate font-semibold">{r.name}</span>
        </div>
      ),
    },
    { key: 'host', label: t('tbl.host'), sortable: true },
    {
      key: 'listeners',
      label: t('tbl.listeners'),
      sortable: true,
      render: (r) => <span className="font-mono">{r.listeners.toLocaleString()}</span>,
    },
    {
      key: 'status',
      label: t('tbl.status'),
      sortable: true,
      render: (r) => (
        <Badge tone={r.status === 'live' ? 'good' : 'neutral'}>
          {r.status === 'live' ? t('status.live') : t('status.inactive')}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHead
        title={t('page.rooms.title')}
        sub={t('page.rooms.sub')}
        right={
          <div className="flex items-center gap-2">
            <Badge tone="good">
              <span className="anim-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {rows.filter((r) => r.status === 'live').length} {t('status.live')}
            </Badge>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              {t('add.new')}
            </button>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={rows as unknown as Record<string, unknown>[]}
        searchKeys={['name', 'host']}
        titleKey={'name' as keyof Record<string, unknown>}
        onEdit={(r) => openEdit(r as unknown as RoomStat)}
        onDelete={(r) => setConfirm(r as unknown as RoomStat)}
        pageSize={8}
      />

      <Modal
        open={open}
        title={editing ? t('form.editRoom') : t('form.addRoom')}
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
        <Field label={t('form.host')} value={form.host} onChange={(v) => setForm((f) => ({ ...f, host: v }))} />
        <Field
          label={t('form.listeners')}
          type="number"
          value={String(form.listeners)}
          onChange={(v) => setForm((f) => ({ ...f, listeners: Number(v) || 0 }))}
        />
        <Field
          label={t('form.status')}
          type="select"
          options={['live', 'closed']}
          value={form.status}
          onChange={(v) => setForm((f) => ({ ...f, status: v as RoomStat['status'] }))}
        />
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
