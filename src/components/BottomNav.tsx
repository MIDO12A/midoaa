import { NavLink } from 'react-router-dom';
import { Grid2x2, Users, Mic, Gift, Menu } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

const items = [
  { to: '/', label: 'nav.dashboard', icon: Grid2x2 },
  { to: '/users', label: 'nav.users', icon: Users },
  { to: '/rooms', label: 'nav.rooms', icon: Mic },
  { to: '/gifts', label: 'nav.gifts', icon: Gift },
];

/** Fixed thumb-reachable navigation for phones — mirrors the five main sections. */
export function BottomNav({ onMore }: { onMore: () => void }) {
  const { t } = useI18n();

  return (
    <nav
      aria-label={t('nav.menu')}
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.to === '/'}
            className={({ isActive }) =>
              `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-[var(--brand)]' : 'text-[var(--dim)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <it.icon className="h-5 w-5" />
                <span className="max-w-full truncate px-0.5">{t(it.label as keyof Dict)}</span>
                <span
                  className={`h-0.5 w-5 rounded-full bg-[var(--brand)] transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )}
          </NavLink>
        ))}
        <button
          onClick={onMore}
          className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold text-[var(--dim)]"
        >
          <Menu className="h-5 w-5" />
          <span>{t('nav.more')}</span>
          <span className="h-0.5 w-5 rounded-full bg-[var(--brand)] opacity-0" />
        </button>
      </div>
    </nav>
  );
}
