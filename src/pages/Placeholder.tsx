import { useLocation, Link } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { navGroups } from '../lib/nav';
import { Card } from '../components/ui';
import type { Dict } from '../lib/i18n';

export default function Placeholder() {
  const { pathname } = useLocation();
  const { t } = useI18n();

  const match = navGroups.flatMap((g) => g.items).find((i) => i.to === pathname);
  const title = match ? t(match.label as keyof Dict) : t('nav.dashboard');

  return (
    <>
      <h1 className="mb-5 text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl">{title}</h1>
      <Card>
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-400">
            <Construction className="h-7 w-7" />
          </div>
          <h2 className="text-sm font-semibold text-[var(--ink)]">{title}</h2>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--dim)]">
            {t('page.placeholder.sub')}
          </p>
          <Link
            to="/"
            className="mt-2 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-white/[0.05]"
          >
            <ArrowLeft className="h-3.5 w-3.5 flip-rtl" />
            {t('back.home')}
          </Link>
        </div>
      </Card>
    </>
  );
}
