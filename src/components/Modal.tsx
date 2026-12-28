import { X } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useEsc } from '../lib/toast';
import type { ReactNode } from 'react';

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { t } = useI18n();
  useEsc(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div
        className="anim-in absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="anim-up relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-4 py-3.5">
          <h2 className="text-sm font-bold text-[var(--ink)]">{title}</h2>
          <button
            onClick={onClose}
            aria-label={t('close')}
            className="rounded-lg p-2 text-[var(--dim)] transition-colors hover:bg-white/5 hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="scroll-thin flex-1 overflow-y-auto p-4">{children}</div>

        {footer && (
          <div className="pb-safe flex shrink-0 gap-2 border-t border-[var(--line)] p-3">{footer}</div>
        )}
      </div>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'number' | 'email' | 'select';
  options?: string[];
}) {
  return (
    <label className="mb-3 block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
        {label}
      </span>
      {type === 'select' ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-[var(--line)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-indigo-500 focus:outline-none light:bg-black/[0.03]"
        >
          {(options ?? []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-[var(--line)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-indigo-500 focus:outline-none light:bg-black/[0.03]"
        />
      )}
    </label>
  );
}
