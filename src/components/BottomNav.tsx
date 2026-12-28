import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, DoorOpen, Gift, Menu } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

const items = [
  { to: '/', label: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'nav.users', icon: Users },
  { to: '/rooms', label: 'nav.rooms', icon: DoorOpen },
  { to: '/gifts', label: 'nav.gifts', icon: Gift },
];

export function BottomNav({ onMore }: { onMore: () => void }) {
  const { t } = useI18n();

  return (
    <nav
      aria-label={t('search.nav')}
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.to === '/'}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-indigo-400' : 'text-[var(--dim)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <it.icon className="h-5 w-5" />
                <span className="truncate px-1">{t(it.label as keyof Dict)}</span>
                <span
                  className={`h-0.5 w-6 rounded-full bg-indigo-500 transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )}
          </NavLink>
        ))}
        <button
          onClick={onMore}
          className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold text-[var(--dim)]"
        >
          <Menu className="h-5 w-5" />
          <span>{t('nav.settings')}</span>
          <span className="h-0.5 w-6 rounded-full bg-indigo-500 opacity-0" />
        </button>
      </div>
    </nav>
  );
}
