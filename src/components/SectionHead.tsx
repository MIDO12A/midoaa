import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

/** Section heading used by every page, sized for a phone first. */
export function SectionHead({
  titleKey,
  subKey,
  action,
}: {
  titleKey: string;
  subKey?: string;
  action?: React.ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="mb-4 mt-2 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
          {t(titleKey as keyof Dict)}
        </h1>
        {subKey && <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t(subKey as keyof Dict)}</p>}
      </div>
      {action}
    </div>
  );
}
