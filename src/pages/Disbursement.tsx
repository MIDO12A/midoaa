import { useMemo, useState } from 'react';
import {
  Wallet, Phone, Check, Ban, Copy, PhoneCall, Settings2, Clock, Coins, Plus, Trash2,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, usePersisted, newId } from '../lib/store';
import { Badge } from '../components/ui';
import { TextInput } from '../components/ImageUpload';
import { avatarTint, initials } from '../lib/format';
import {
  seedMethods, seedWithdrawals, defaultDisbursement,
  type PayMethod, type WithdrawalRow, type DisbursementConfig,
} from '../lib/ops';

const statusTone: Record<WithdrawalRow['status'], 'good' | 'warn' | 'bad' | 'brand'> = {
  pending: 'warn',
  approved: 'brand',
  rejected: 'bad',
  paid: 'good',
};

export default function Disbursement() {
  const { t } = useI18n();
  const { push } = useToast();
  const [tab, setTab] = useState<'requests' | 'methods'>('requests');

  const rows = useCollection<WithdrawalRow>('data:withdrawals', seedWithdrawals);
  const methods = useCollection<PayMethod>('data:payMethods', seedMethods);
  const [config, setConfig] = usePersisted<DisbursementConfig>('settings:disbursement', defaultDisbursement);

  const [filter, setFilter] = useState<'' | WithdrawalRow['status']>('pending');
  const [phoneDraft, setPhoneDraft] = useState<Record<string, string>>({});
  const [newMethod, setNewMethod] = useState<{ key: string; label: string; hint: string } | null>(null);

  const data = useMemo(
    () => (filter ? rows.items.filter((r) => r.status === filter) : rows.items),
    [rows.items, filter],
  );

  const counts = {
    pending: rows.items.filter((r) => r.status === 'pending').length,
    approved: rows.items.filter((r) => r.status === 'approved').length,
    paid: rows.items.filter((r) => r.status === 'paid').length,
    rejected: rows.items.filter((r) => r.status === 'rejected').length,
  };

  const decide = (row: WithdrawalRow, status: WithdrawalRow['status']) => {
    const phone = phoneDraft[row.id] ?? row.adminPhone ?? config.adminPhone;
    rows.update(row.id, { ...row, status, adminPhone: phone });
    push(status === 'approved' ? t('dis.approvedMsg') : status === 'rejected' ? t('dis.rejectedMsg') : t('dis.paidMsg'), status === 'rejected' ? 'bad' : 'good');
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      push(t('toast.copied'), 'info');
    } catch {
      push(text, 'info');
    }
  };

  return (
    <>
      <div className="mb-4 mt-3 sm:mt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          {t('dis.title')}
        </h1>
        <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('dis.sub')}</p>
      </div>

      <div className="mb-4 flex gap-2">
        {(['requests', 'methods'] as const).map((x) => (
          <button
            key={x}
            onClick={() => setTab(x)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[12px] font-bold transition-colors ${
              tab === x ? 'bg-[var(--brand)] text-white' : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)]'
            }`}
          >
            {x === 'requests' ? <Wallet className="h-3.5 w-3.5" /> : <Settings2 className="h-3.5 w-3.5" />}
            {x === 'requests' ? t('dis.requestsTab') : t('dis.methodsTab')}
          </button>
        ))}
      </div>

      {tab === 'requests' ? (
        <>
          {/* the admin phone the host will see, always editable here */}
          <div className="mb-4 rounded-2xl border border-[var(--brand)]/30 bg-[var(--brand)]/5 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Phone className="h-4 w-4 text-[var(--brand)]" />
              <span className="text-[12px] font-bold text-[var(--ink)]">{t('dis.adminPhone')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={config.adminPhone}
                onChange={(e) => setConfig({ ...config, adminPhone: e.target.value })}
                className="min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none"
              />
              <button
                onClick={() => copy(config.adminPhone)}
                className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)]"
                aria-label={t('media.copy')}
              >
                <Copy className="h-4 w-4" />
              </button>
              <a
                href={`tel:${config.adminPhone.replace(/\s/g, '')}`}
                className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand)] text-white"
                aria-label={t('dis.call')}
              >
                <PhoneCall className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">{t('dis.adminPhoneHint')}</p>
          </div>

          {/* status filters */}
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([
              { id: 'pending', label: t('dis.pending'), value: counts.pending, tone: 'text-amber-600 dark:text-amber-400' },
              { id: 'approved', label: t('dis.approved'), value: counts.approved, tone: 'text-indigo-600 dark:text-indigo-400' },
              { id: 'paid', label: t('dis.paid'), value: counts.paid, tone: 'text-emerald-600 dark:text-emerald-400' },
              { id: 'rejected', label: t('dis.rejected'), value: counts.rejected, tone: 'text-rose-600 dark:text-rose-400' },
            ] as const).map((s) => (
              <button
                key={s.id}
                onClick={() => setFilter(filter === s.id ? '' : s.id)}
                className={`rounded-2xl border p-3.5 text-start transition-colors ${
                  filter === s.id ? 'border-[var(--brand)] bg-[var(--brand)]/5' : 'border-[var(--line)] bg-[var(--surface)]'
                }`}
              >
                <div className={`font-mono text-xl font-bold ${s.tone}`}>{s.value}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
              </button>
            ))}
          </div>

          {data.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--line)] py-16 text-center text-xs text-[var(--dim)]">
              {t('dis.empty')}
            </p>
          ) : (
            <ul className="space-y-2">
              {data.map((r) => (
                <li key={r.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
                  <div className="flex items-start gap-3">
                    <span
                      style={{ background: avatarTint(r.applicant) }}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                    >
                      {initials(r.applicant)}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[13px] font-bold text-[var(--ink)]">{r.applicant}</span>
                        <span className="font-mono text-[10px] text-[var(--dim)]">{r.applicantId}</span>
                        <Badge tone="neutral">{r.role}</Badge>
                        <Badge tone={statusTone[r.status]}>{t(`dis.st.${r.status}` as never)}</Badge>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {[
                          { label: t('dis.method'), value: r.method },
                          { label: t('dis.account'), value: r.account },
                          { label: t('dis.diamonds'), value: r.diamonds.toLocaleString() },
                          { label: t('dis.amount'), value: `$${r.amount.toLocaleString()}` },
                        ].map((s) => (
                          <div key={s.label} className="rounded-xl bg-[var(--chip)] p-2.5">
                            <div className="truncate text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
                            <div className="truncate font-mono text-[12px] font-bold text-[var(--ink)]">{s.value}</div>
                          </div>
                        ))}
                      </div>

                      {r.adminPhone && r.status !== 'rejected' && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-[11px] text-emerald-700 dark:text-emerald-300">{t('dis.sentTo')}</span>
                          <span className="font-mono text-[12px] font-bold text-[var(--ink)]">{r.adminPhone}</span>
                          <button onClick={() => copy(r.adminPhone)} aria-label={t('media.copy')} className="text-[var(--dim)]">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      <p className="mt-1.5 font-mono text-[10px] text-[var(--dim)]">{r.at}</p>

                      {(r.status === 'pending' || r.status === 'approved') && (
                        <div className="mt-3">
                          <TextInput
                            label={t('dis.confirmPhone')}
                            value={phoneDraft[r.id] ?? r.adminPhone ?? config.adminPhone}
                            onChange={(v) => setPhoneDraft((s) => ({ ...s, [r.id]: v }))}
                          />
                          <div className="flex gap-2">
                            {r.status === 'pending' && (
                              <button
                                onClick={() => decide(r, 'approved')}
                                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] text-[12px] font-bold text-white active:scale-[0.98]"
                              >
                                <Check className="h-3.5 w-3.5" />
                                {t('dis.approveSend')}
                              </button>
                            )}
                            {r.status === 'approved' && (
                              <button
                                onClick={() => decide(r, 'paid')}
                                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-[12px] font-bold text-white active:scale-[0.98]"
                              >
                                <Wallet className="h-3.5 w-3.5" />
                                {t('dis.markPaid')}
                              </button>
                            )}
                            {r.status === 'pending' && (
                              <button
                                onClick={() => decide(r, 'rejected')}
                                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 text-[12px] font-bold text-rose-600 active:bg-rose-500/10 dark:text-rose-400"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                {t('dis.reject')}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <div className="mb-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <TextInput
              label={t('dis.adminPhone')}
              value={config.adminPhone}
              onChange={(v) => setConfig({ ...config, adminPhone: v })}
              hint={t('dis.adminPhoneHint')}
            />
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label={t('dis.minDiamonds')}
                type="number"
                value={config.minDiamonds}
                onChange={(v) => setConfig({ ...config, minDiamonds: Number(v) || 0 })}
              />
              <TextInput
                label={t('dis.fee')}
                type="number"
                value={config.feePercent}
                onChange={(v) => setConfig({ ...config, feePercent: Number(v) || 0 })}
              />
            </div>
            <TextInput label={t('ag.note')} value={config.note} onChange={(v) => setConfig({ ...config, note: v })} />
          </div>

          <ul className="space-y-2">
            {methods.items.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-bold text-[var(--ink)]">{m.label}</div>
                  <div className="truncate font-mono text-[10px] text-[var(--dim)]">{m.key} · {m.hint}</div>
                </div>
                <button
                  role="switch"
                  aria-checked={m.active}
                  aria-label={m.label}
                  onClick={() => methods.update(m.id, { ...m, active: !m.active })}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${m.active ? 'bg-[var(--brand)]' : 'bg-[var(--line)]'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${m.active ? 'start-[22px]' : 'start-0.5'}`} />
                </button>
                <button
                  onClick={() => methods.remove(m.id)}
                  aria-label={t('tbl.delete')}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <button
            onClick={() => setNewMethod({ key: '', label: '', hint: '' })}
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--ink)]"
          >
            <Plus className="h-3.5 w-3.5" />
            {t('dis.addMethod')}
          </button>
        </>
      )}

      {newMethod && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setNewMethod(null)} aria-hidden="true" />
          <div className="anim-up relative w-full rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:max-w-sm sm:rounded-2xl">
            <h2 className="mb-3 text-sm font-bold text-[var(--ink)]">{t('dis.addMethod')}</h2>
            <TextInput label={t('dis.methodLabel')} value={newMethod.label} onChange={(v) => setNewMethod({ ...newMethod, label: v })} />
            <TextInput label={t('dis.methodKey')} value={newMethod.key} onChange={(v) => setNewMethod({ ...newMethod, key: v })} />
            <TextInput label={t('dis.methodHint')} value={newMethod.hint} onChange={(v) => setNewMethod({ ...newMethod, hint: v })} />
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => {
                  if (!newMethod.label.trim()) return push(t('form.nameRequired'), 'bad');
                  methods.add({ id: newId(), ...newMethod, active: true });
                  push(t('form.created'));
                  setNewMethod(null);
                }}
                className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
              >
                {t('form.save')}
              </button>
              <button
                onClick={() => setNewMethod(null)}
                className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
              >
                {t('form.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* gateways / runtime note */}
      <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="mb-2 flex items-center gap-2">
          <Clock className="h-4 w-4 text-[var(--dim)]" />
          <span className="text-[12px] font-bold text-[var(--ink)]">{t('dis.feeLine')}</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[var(--dim)]">
          {t('dis.feeLineBody')} {config.feePercent}% · {t('dis.minDiamonds')} {config.minDiamonds.toLocaleString()}
        </p>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--dim)]">
          <Coins className="h-3.5 w-3.5" />
          {t('dis.methodsActive')}: {methods.items.filter((m) => m.active).length} / {methods.items.length}
        </div>
      </div>
    </>
  );
}
