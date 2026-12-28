import { Link, useLocation } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

const TITLES: Record<string, string> = {
  '/messages': 'nav.messages',
  '/my-tasks': 'nav.myTasks',
  '/members': 'nav.members',
  '/settings': 'nav.settings',
};

export default function Placeholder() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const key = TITLES[pathname];
  const title = key ? t(key as keyof Dict) : t('nav.home');

  return (
    <>
      <h1 className="mb-5 mt-1 text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
        {title}
      </h1>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand)]/10 text-[var(--brand)]">
            <Construction className="h-7 w-7" />
          </div>
          <h2 className="text-sm font-bold text-[var(--ink)]">{title}</h2>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--dim)]">
            {t('page.placeholder.sub')}
          </p>
          <Link
            to="/"
            className="mt-2 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--chip)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 flip-rtl" />
            {t('back.home')}
          </Link>
        </div>
      </div>
    </>
  );
}
