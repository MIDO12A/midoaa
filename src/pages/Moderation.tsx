import { useMemo, useState } from 'react';
import { Check, Ban, Image as ImageIcon, Type, DoorOpen, FileText, Clock, ShieldCheck } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection } from '../lib/store';
import { Badge } from '../components/ui';
import { avatarTint, initials } from '../lib/format';
import { seedModeration, type ModerationRow } from '../lib/games';

const kindIcon: Record<ModerationRow['kind'], typeof ImageIcon> = {
  image: ImageIcon,
  name: Type,
  room: DoorOpen,
  bio: FileText,
};

/**
 * What a user submitted is held here until an admin approves or rejects it —
 * nothing reaches other members while it is pending.
 */
export default function Moderation() {
  const { t } = useI18n();
  const { push } = useToast();
  const queue = useCollection<ModerationRow>('data:moderation', seedModeration);
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');

  const data = useMemo(() => queue.items.filter((r) => r.status === status), [queue.items, status]);
  const counts = {
    pending: queue.items.filter((r) => r.status === 'pending').length,
    approved: queue.items.filter((r) => r.status === 'approved').length,
    rejected: queue.items.filter((r) => r.status === 'rejected').length,
  };

  const decide = (row: ModerationRow, next: 'approved' | 'rejected') => {
    queue.update(row.id, { ...row, status: next });
    push(next === 'approved' ? t('md.approved') : t('md.rejected'), next === 'approved' ? 'good' : 'bad');
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('md.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('md.sub')}</p>
        </div>
        {counts.pending > 0 && (
          <Badge tone="warn">
            <Clock className="h-3 w-3" />
            {counts.pending} {t('md.awaiting')}
          </Badge>
        )}
      </div>

      {/* summary */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        {([
          { id: 'pending', label: t('md.pending'), value: counts.pending, tone: 'text-amber-600 dark:text-amber-400' },
          { id: 'approved', label: t('md.approvedTab'), value: counts.approved, tone: 'text-emerald-600 dark:text-emerald-400' },
          { id: 'rejected', label: t('md.rejectedTab'), value: counts.rejected, tone: 'text-rose-600 dark:text-rose-400' },
        ] as const).map((s) => (
          <button
            key={s.id}
            onClick={() => setStatus(s.id)}
            className={`rounded-2xl border p-4 text-start transition-colors ${
              status === s.id ? 'border-[var(--brand)] bg-[var(--brand)]/5' : 'border-[var(--line)] bg-[var(--surface)]'
            }`}
          >
            <div className={`font-mono text-xl font-bold ${s.tone}`}>{s.value}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">{s.label}</div>
          </button>
        ))}
      </div>

      {data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--line)] py-16 text-center text-xs text-[var(--dim)]">
          {t('md.empty')}
        </p>
      ) : (
        <ul className="space-y-2">
          {data.map((row) => {
            const Icon = kindIcon[row.kind] ?? ShieldCheck;
            return (
              <li key={row.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
                <div className="flex items-start gap-3">
                  <span
                    style={{ background: avatarTint(row.owner) }}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                  >
                    {initials(row.owner)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[12px] font-bold text-[var(--ink)]">{row.owner}</span>
                      <span className="font-mono text-[10px] text-[var(--dim)]">{row.ownerId}</span>
                      <Badge tone="brand">
                        <Icon className="h-3 w-3" />
                        {t(`md.kind.${row.kind}` as never)}
                      </Badge>
                    </div>

                    {row.preview && (
                      <img src={row.preview} alt="" className="mt-2 h-24 w-24 rounded-xl object-cover" />
                    )}

                    <p className="mt-1 text-[12px] text-[var(--ink)]">{row.content}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--dim)]">{row.reason}</p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--dim)]">{row.at}</p>

                    {status === 'pending' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => decide(row, 'approved')}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-[12px] font-bold text-white active:scale-[0.98]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {t('md.approve')}
                        </button>
                        <button
                          onClick={() => decide(row, 'rejected')}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 text-[12px] font-bold text-rose-600 active:bg-rose-500/10 dark:text-rose-400"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          {t('md.reject')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
