import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { PageHead, Card, CardHead } from '../components/ui';
import { Modal, Field } from '../components/Modal';
import DataTable, { type Column } from '../components/DataTable';
import { BarList } from '../components/Charts';
import { topGifts as seed, type GiftStat } from '../lib/data';
import { formatCompact, formatNumber } from '../lib/format';

export default function Gifts() {
  const { t, lang } = useI18n();
  const { push } = useToast();

  const [rows, setRows] = useState<GiftStat[]>(seed);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GiftStat | null>(null);
  const [form, setForm] = useState<GiftStat>({ name: '', emoji: '🎁', sent: 0, price: 1 });
  const [confirm, setConfirm] = useState<GiftStat | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', emoji: '🎁', sent: 0, price: 1 });
    setOpen(true);
  };

  const openEdit = (g: GiftStat) => {
    setEditing(g);
    setForm({ ...g });
    setOpen(true);
  };

  const save = () => {
    if (!form.name.trim()) {
      push(t('form.nameRequired'), 'bad');
      return;
    }
    if (editing) {
      setRows((s) => s.map((g) => (g.name === editing.name ? form : g)));
      push(t('form.updated'));
    } else {
      setRows((s) => [form, ...s]);
      push(t('form.created'));
    }
    setOpen(false);
  };

  const remove = () => {
    if (!confirm) return;
    setRows((s) => s.filter((g) => g.name !== confirm.name));
    push(t('form.deleted'), 'bad');
    setConfirm(null);
  };

  const columns: Column<GiftStat>[] = [
    {
      key: 'name',
      label: t('tbl.gift'),
      sortable: true,
      render: (g) => (
        <span className="flex items-center gap-2 font-semibold">
          <span className="text-base">{g.emoji}</span>
          {g.name}
        </span>
      ),
    },
    {
      key: 'price',
      label: t('tbl.price'),
      sortable: true,
      render: (g) => <span className="font-mono">{formatNumber(g.price, lang)}</span>,
    },
    {
      key: 'sent',
      label: t('tbl.sent'),
      sortable: true,
      render: (g) => <span className="font-mono">{formatNumber(g.sent, lang)}</span>,
    },
    {
      key: 'total',
      label: t('tbl.total'),
      sortable: true,
      render: (g) => (
        <span className="font-mono font-semibold text-emerald-400">
          ${formatCompact(g.price * g.sent, lang)}
        </span>
      ),
    },
  ];

  const totalValue = rows.reduce((s, g) => s + g.price * g.sent, 0);

  return (
    <>
      <PageHead
        title={t('page.gifts.title')}
        sub={t('page.gifts.sub')}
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

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead title={t('chart.gifts')} sub={t('chart.giftsSub')} />
          <BarList
            items={rows.slice(0, 5).map((g) => ({
              label: `${g.emoji} ${g.name}`,
              value: g.sent,
              hint: formatCompact(g.sent, lang),
            }))}
          />
        </Card>
        <Card>
          <CardHead title={t('tbl.total')} />
          <div className="font-mono text-2xl font-bold text-[var(--ink)]">
            ${formatCompact(totalValue, lang)}
          </div>
        </Card>
      </div>

      <DataTable
        columns={columns}
        data={rows as unknown as Record<string, unknown>[]}
        searchKeys={['name']}
        titleKey={'name' as keyof Record<string, unknown>}
        onEdit={(g) => openEdit(g as unknown as GiftStat)}
        onDelete={(g) => setConfirm(g as unknown as GiftStat)}
      />

      <Modal
        open={open}
        title={editing ? t('form.editGift') : t('form.addGift')}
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
        <Field label={t('form.emoji')} value={form.emoji} onChange={(v) => setForm((f) => ({ ...f, emoji: v }))} />
        <Field
          label={t('form.price')}
          type="number"
          value={String(form.price)}
          onChange={(v) => setForm((f) => ({ ...f, price: Number(v) || 0 }))}
        />
        <Field
          label={t('form.sent')}
          type="number"
          value={String(form.sent)}
          onChange={(v) => setForm((f) => ({ ...f, sent: Number(v) || 0 }))}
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
