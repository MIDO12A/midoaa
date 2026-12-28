import { useMemo, useState } from 'react';
import {
  Plus, Search, X, Trash2, Pencil, Handshake, Coins, Wallet, Users2,
  ArrowDownToLine, ArrowUpFromLine, Check, Ban, Eye, Building2,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { ImageSlot, TextInput } from '../components/ImageUpload';
import { Badge } from '../components/ui';
import { avatarTint, initials } from '../lib/format';
import {
  seedAgencies, PAYOUT_METHODS, type AgencyRow, type AgentRow, type TransferRow, type PayoutRow,
} from '../lib/agencies';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

const TYPE_KEY: Record<TransferRow['type'], string> = {
  'admin-to-agency': 'ag.adminToAgency',
  'agency-to-user': 'ag.agencyToUser',
  'user-to-agency': 'ag.userToAgency',
};

const statusTone: Record<PayoutRow['status'], 'good' | 'warn' | 'bad' | 'neutral'> = {
  pending: 'warn',
  approved: 'brand' as never,
  rejected: 'bad',
  paid: 'good',
};

export default function Agencies() {
  const { t } = useI18n();
  const { push } = useToast();
  const agencies = useCollection<AgencyRow>('data:agencies', seedAgencies);

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<AgencyRow | null>(null);
  const [form, setForm] = useState<AgencyRow>(blankAgency());
  const [confirm, setConfirm] = useState<AgencyRow | null>(null);
  const [viewing, setViewing] = useState<AgencyRow | null>(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return agencies.items.filter(
      (a) =>
        (!q ||
          a.name.toLowerCase().includes(q) ||
          a.owner.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q)) &&
        (!status || (status === 'active' ? a.active : !a.active)),
    );
  }, [agencies.items, query, status]);

  const save = () => {
    if (!form.name.trim()) return push(t('form.nameRequired'), 'bad');
    if (editing) {
      agencies.update(editing.id, form);
      push(t('form.updated'));
    } else {
      agencies.add(form);
      push(t('form.created'));
    }
    setOpenForm(false);
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('nav.agencies')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('ag.sub')}</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm(blankAgency());
            setOpenForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('ag.addAgency')}
        </button>
      </div>

      {/* totals */}
      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { icon: Building2, label: t('ag.count'), value: String(agencies.items.length) },
          { icon: Users2, label: t('ag.agents'), value: String(agencies.items.reduce((s, a) => s + a.agents.length, 0)) },
          { icon: Coins, label: t('ag.balance'), value: agencies.items.reduce((s, a) => s + a.balance, 0).toLocaleString() },
          { icon: Wallet, label: t('ag.revenue'), value: `$${agencies.items.reduce((s, a) => s + a.revenue, 0).toLocaleString()}` },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <s.icon className="mb-2 h-4 w-4 text-[var(--brand)]" />
            <div className="font-mono text-lg font-bold text-[var(--ink)]">{s.value}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
          </div>
        ))}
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
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
          <option value="">{t('filter.status')}: {t('filter.all')}</option>
          <option value="active">{t('status.active')}</option>
          <option value="inactive">{t('status.inactive')}</option>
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
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.map((a) => (
            <li key={a.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                {a.logo ? (
                  <img src={a.logo} alt={a.name} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                    <Handshake className="h-5 w-5" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-[14px] font-bold text-[var(--ink)]">{a.name}</h3>
                    <Badge tone={a.active ? 'good' : 'neutral'}>
                      {a.active ? t('status.active') : t('status.inactive')}
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--dim)]">
                    {a.owner} · {a.ownerId} · {a.country}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[var(--dim)]">
                    {t('ag.code')} {a.code} · {a.commissionPercent}%
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: t('ag.agentsCount'), value: String(a.agents.length), tone: 'text-[var(--ink)]' },
                  { label: t('ag.balance'), value: a.balance.toLocaleString(), tone: 'text-[var(--brand)]' },
                  { label: t('ag.revenue'), value: `$${a.revenue.toLocaleString()}`, tone: 'text-emerald-600 dark:text-emerald-400' },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl bg-[var(--chip)] p-2.5">
                    <div className={`font-mono text-[13px] font-bold ${s.tone}`}>{s.value}</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
                  </div>
                ))}
              </div>

              {a.payouts.some((p) => p.status === 'pending') && (
                <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
                  <Wallet className="h-3.5 w-3.5 shrink-0" />
                  {t('ag.pendingPayout')}: ${a.payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0).toLocaleString()}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  onClick={() => setViewing(a)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--brand)] px-2.5 text-[11px] font-bold text-white"
                >
                  <Eye className="h-3 w-3" />
                  {t('ag.manage')}
                </button>
                <button
                  onClick={() => agencies.update(a.id, { ...a, active: !a.active })}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 text-[11px] font-bold text-[var(--dim)]"
                >
                  {a.active ? <Ban className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                  {a.active ? t('ag.suspend') : t('ag.activate')}
                </button>
                <button
                  onClick={() => {
                    setEditing(a);
                    setForm({ ...a });
                    setOpenForm(true);
                  }}
                  aria-label={t('tbl.edit')}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setConfirm(a)}
                  aria-label={t('tbl.delete')}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* agency form */}
      <Modal
        open={openForm}
        title={editing ? t('ag.editAgency') : t('ag.addAgency')}
        onClose={() => setOpenForm(false)}
        footer={
          <>
            <button onClick={save} className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white">
              {t('form.save')}
            </button>
            <button
              onClick={() => setOpenForm(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <ImageSlot
          label={t('ag.logo')}
          url={form.logo}
          aspect="1 / 1"
          onChange={(url) => setForm((f) => ({ ...f, logo: url }))}
        />
        <TextInput label={t('ag.name')} value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
        <TextInput label={t('ag.owner')} value={form.owner} onChange={(v) => setForm((f) => ({ ...f, owner: v }))} />
        <TextInput label={t('ag.ownerId')} value={form.ownerId} onChange={(v) => setForm((f) => ({ ...f, ownerId: v }))} />
        <TextInput label={t('ag.code')} value={form.code} onChange={(v) => setForm((f) => ({ ...f, code: v }))} />
        <TextInput label={t('ag.country')} value={form.country} onChange={(v) => setForm((f) => ({ ...f, country: v }))} />
        <TextInput
          label={t('ag.commission')}
          type="number"
          value={form.commissionPercent}
          onChange={(v) => setForm((f) => ({ ...f, commissionPercent: Number(v) || 0 }))}
        />
        <TextInput
          label={t('ag.balance')}
          type="number"
          value={form.balance}
          onChange={(v) => setForm((f) => ({ ...f, balance: Number(v) || 0 }))}
        />
        <TextInput
          label={t('ag.revenue')}
          type="number"
          value={form.revenue}
          onChange={(v) => setForm((f) => ({ ...f, revenue: Number(v) || 0 }))}
        />
        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-bold text-[var(--ink)]">{t('status.active')}</span>
        </label>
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
                if (confirm) agencies.remove(confirm.id);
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

      {viewing && (
        <AgencyPanel
          agency={viewing}
          onClose={() => setViewing(null)}
          onChange={(next) => {
            agencies.update(next.id, next);
            setViewing(next);
          }}
        />
      )}
    </>
  );
}

/** The agency workbench: agents, coin movements and payout approvals. */
function AgencyPanel({
  agency,
  onClose,
  onChange,
}: {
  agency: AgencyRow;
  onClose: () => void;
  onChange: (next: AgencyRow) => void;
}) {
  const { t } = useI18n();
  const { push } = useToast();
  const [tab, setTab] = useState<'agents' | 'transfers' | 'payouts'>('agents');
  const [agentForm, setAgentForm] = useState<AgentRow | null>(null);
  const [transfer, setTransfer] = useState<{ type: TransferRow['type']; to: string; coins: number; note: string } | null>(null);

  const addTransfer = () => {
    if (!transfer || transfer.coins <= 0) return push(t('ag.coinsRequired'), 'bad');
    const row: TransferRow = {
      id: newId(),
      agencyId: agency.id,
      type: transfer.type,
      from: transfer.type === 'admin-to-agency' ? t('ag.admin') : transfer.type === 'agency-to-user' ? agency.name : transfer.to,
      to: transfer.type === 'admin-to-agency' ? agency.name : transfer.to,
      coins: transfer.coins,
      note: transfer.note,
      at: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    const next: AgencyRow = {
      ...agency,
      transfers: [row, ...agency.transfers],
      balance:
        transfer.type === 'admin-to-agency'
          ? agency.balance + transfer.coins
          : transfer.type === 'agency-to-user'
            ? Math.max(0, agency.balance - transfer.coins)
            : agency.balance + transfer.coins,
    };
    onChange(next);
    push(t('ag.transferDone'));
    setTransfer(null);
  };

  const setPayoutStatus = (id: string, status: PayoutRow['status']) => {
    onChange({
      ...agency,
      payouts: agency.payouts.map((p) => (p.id === id ? { ...p, status } : p)),
    });
    push(status === 'rejected' ? t('ag.payoutRejected') : t('ag.payoutUpdated'), status === 'rejected' ? 'bad' : 'good');
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div className="anim-up relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:max-w-3xl sm:rounded-2xl">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            {agency.logo ? (
              <img src={agency.logo} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                <Handshake className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-[var(--ink)]">{agency.name}</h2>
              <p className="truncate font-mono text-[10px] text-[var(--dim)]">
                {agency.code} · {agency.owner} ({agency.ownerId})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={t('close')}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--dim)] transition-colors hover:bg-[var(--chip)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex shrink-0 gap-2 border-b border-[var(--line)] px-4 py-2.5">
          {(['agents', 'transfers', 'payouts'] as const).map((x) => (
            <button
              key={x}
              onClick={() => setTab(x)}
              className={`rounded-xl px-3 py-2 text-[11px] font-bold transition-colors ${
                tab === x ? 'bg-[var(--brand)] text-white' : 'text-[var(--dim)] hover:bg-[var(--chip)]'
              }`}
            >
              {x === 'agents' ? t('ag.agentTab') : x === 'transfers' ? t('ag.transferTab') : t('ag.payoutTab')}
            </button>
          ))}
        </div>

        <div className="scroll-thin flex-1 overflow-y-auto p-4">
          {tab === 'agents' && (
            <>
              <ul className="mb-3 space-y-2">
                {agency.agents.length === 0 && (
                  <p className="rounded-xl border border-dashed border-[var(--line)] py-8 text-center text-[11px] text-[var(--dim)]">
                    {t('ag.noAgents')}
                  </p>
                )}
                {agency.agents.map((ag) => (
                  <li key={ag.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-3">
                    <span
                      style={{ background: avatarTint(ag.name) }}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                    >
                      {initials(ag.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-[12px] font-bold text-[var(--ink)]">{ag.name}</span>
                        {!ag.active && <Badge tone="neutral">{t('status.inactive')}</Badge>}
                      </div>
                      <div className="truncate font-mono text-[10px] text-[var(--dim)]">
                        {ag.userId} · {ag.phone} · {ag.sharePercent}% · {ag.balance.toLocaleString()}
                      </div>
                    </div>
                    <button
                      onClick={() => setAgentForm(ag)}
                      aria-label={t('tbl.edit')}
                      className="grid h-8 w-8 place-items-center rounded-lg text-[var(--brand)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onChange({ ...agency, agents: agency.agents.filter((x) => x.id !== ag.id) })}
                      aria-label={t('tbl.delete')}
                      className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                onClick={() =>
                  setAgentForm({ id: 'new', name: '', userId: '', phone: '', country: '', sharePercent: 20, balance: 0, active: true, joined: new Date().toISOString().slice(0, 10) })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--ink)]"
              >
                <Plus className="h-3.5 w-3.5" />
                {t('ag.addAgent')}
              </button>
            </>
          )}

          {tab === 'transfers' && (
            <>
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  onClick={() => setTransfer({ type: 'admin-to-agency', to: agency.name, coins: 0, note: '' })}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 py-2 text-[11px] font-bold text-white"
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                  {t('ag.topUpAgency')}
                </button>
                <button
                  onClick={() => setTransfer({ type: 'agency-to-user', to: '', coins: 0, note: '' })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] px-3 py-2 text-[11px] font-bold text-[var(--ink)]"
                >
                  <ArrowUpFromLine className="h-3.5 w-3.5" />
                  {t('ag.sendToUser')}
                </button>
              </div>

              {agency.transfers.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--line)] py-8 text-center text-[11px] text-[var(--dim)]">
                  {t('ag.noTransfers')}
                </p>
              ) : (
                <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
                  {agency.transfers.map((tr) => (
                    <li key={tr.id} className="flex items-center gap-3 p-3">
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                          tr.type === 'admin-to-agency'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : tr.type === 'agency-to-user'
                              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {tr.type === 'user-to-agency' ? <ArrowDownToLine className="h-3.5 w-3.5" /> : <ArrowUpFromLine className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] font-bold text-[var(--ink)]">
                          {t(TYPE_KEY[tr.type] as never)}: {tr.from} → {tr.to}
                        </div>
                        <div className="truncate font-mono text-[10px] text-[var(--dim)]">
                          {tr.coins.toLocaleString()} {t('lv.coins')} · {tr.note} · {tr.at}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tab === 'payouts' && (
            <>
              {agency.payouts.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--line)] py-8 text-center text-[11px] text-[var(--dim)]">
                  {t('ag.noPayouts')}
                </p>
              ) : (
                <ul className="space-y-2">
                  {agency.payouts.map((p) => (
                    <li key={p.id} className="rounded-xl border border-[var(--line)] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono text-[15px] font-bold text-[var(--ink)]">
                            ${p.amount.toLocaleString()}
                            <span className="ms-2 text-[11px] font-normal text-[var(--dim)]">
                              {t('ag.net')} ${p.net.toLocaleString()}
                            </span>
                          </div>
                          <div className="font-mono text-[10px] text-[var(--dim)]">
                            {p.method} · {p.feePercent}% · {p.requestedBy} · {p.at}
                          </div>
                        </div>
                        <Badge
                          tone={
                            p.status === 'paid' ? 'good' : p.status === 'pending' ? 'warn' : p.status === 'rejected' ? 'bad' : 'brand'
                          }
                        >
                          {t(`ag.st.${p.status}` as never)}
                        </Badge>
                      </div>

                      {p.status === 'pending' && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            onClick={() => setPayoutStatus(p.id, 'approved')}
                            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] text-[11px] font-bold text-white"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {t('ag.approve')}
                          </button>
                          <button
                            onClick={() => setPayoutStatus(p.id, 'rejected')}
                            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 text-[11px] font-bold text-rose-600 dark:text-rose-400"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            {t('ag.reject')}
                          </button>
                        </div>
                      )}
                      {p.status === 'approved' && (
                        <button
                          onClick={() => setPayoutStatus(p.id, 'paid')}
                          className="mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 text-[11px] font-bold text-white"
                        >
                          <Wallet className="h-3.5 w-3.5" />
                          {t('ag.markPaid')}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* agent form */}
        <Modal
          open={!!agentForm}
          title={agentForm?.id === 'new' ? t('ag.addAgent') : t('ag.editAgent')}
          onClose={() => setAgentForm(null)}
          footer={
            <>
              <button
                onClick={() => {
                  if (!agentForm) return;
                  if (!agentForm.name.trim()) return push(t('form.nameRequired'), 'bad');
                  const list =
                    agentForm.id === 'new'
                      ? [...agency.agents, { ...agentForm, id: newId() }]
                      : agency.agents.map((x) => (x.id === agentForm.id ? agentForm : x));
                  onChange({ ...agency, agents: list });
                  push(agentForm.id === 'new' ? t('form.created') : t('form.updated'));
                  setAgentForm(null);
                }}
                className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
              >
                {t('form.save')}
              </button>
              <button
                onClick={() => setAgentForm(null)}
                className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
              >
                {t('form.cancel')}
              </button>
            </>
          }
        >
          {agentForm && (
            <>
              <TextInput label={t('form.name')} value={agentForm.name} onChange={(v) => setAgentForm({ ...agentForm, name: v })} />
              <TextInput label={t('ag.userId')} value={agentForm.userId} onChange={(v) => setAgentForm({ ...agentForm, userId: v })} />
              <TextInput label={t('set.phone')} value={agentForm.phone} onChange={(v) => setAgentForm({ ...agentForm, phone: v })} />
              <TextInput label={t('ag.country')} value={agentForm.country} onChange={(v) => setAgentForm({ ...agentForm, country: v })} />
              <TextInput
                label={t('ag.share')}
                type="number"
                value={agentForm.sharePercent}
                onChange={(v) => setAgentForm({ ...agentForm, sharePercent: Number(v) || 0 })}
              />
              <TextInput
                label={t('ag.balance')}
                type="number"
                value={agentForm.balance}
                onChange={(v) => setAgentForm({ ...agentForm, balance: Number(v) || 0 })}
              />
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={agentForm.active}
                  onChange={(e) => setAgentForm({ ...agentForm, active: e.target.checked })}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span className="text-xs font-bold text-[var(--ink)]">{t('status.active')}</span>
              </label>
            </>
          )}
        </Modal>

        {/* transfer form */}
        <Modal
          open={!!transfer}
          title={transfer?.type === 'admin-to-agency' ? t('ag.topUpAgency') : t('ag.sendToUser')}
          onClose={() => setTransfer(null)}
          footer={
            <>
              <button onClick={addTransfer} className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white">
                {t('form.save')}
              </button>
              <button
                onClick={() => setTransfer(null)}
                className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
              >
                {t('form.cancel')}
              </button>
            </>
          }
        >
          {transfer && (
            <>
              <TextInput
                label={transfer.type === 'admin-to-agency' ? t('ag.agency') : t('ag.recipient')}
                value={transfer.to}
                onChange={(v) => setTransfer({ ...transfer, to: v })}
              />
              <TextInput
                label={t('tbl.coins')}
                type="number"
                value={transfer.coins}
                onChange={(v) => setTransfer({ ...transfer, coins: Number(v) || 0 })}
              />
              <TextInput label={t('ag.note')} value={transfer.note} onChange={(v) => setTransfer({ ...transfer, note: v })} />
            </>
          )}
        </Modal>
      </div>
    </div>
  );
}

function blankAgency(): AgencyRow {
  return {
    id: newId(),
    name: '',
    owner: '',
    ownerId: '',
    code: 'AG-' + String(Math.floor(1000 + Math.random() * 8999)),
    logo: '',
    country: '',
    commissionPercent: 20,
    balance: 0,
    revenue: 0,
    active: true,
    createdAt: new Date().toISOString().slice(0, 10),
    agents: [],
    transfers: [],
    payouts: [],
  };
}
