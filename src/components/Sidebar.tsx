import { NavLink } from 'react-router-dom';
import { useMemo, useState } from 'react';
import {
  LayoutDashboard, BarChart3, FileText, Users, Crown, Handshake, Gift, Store, Package, Tag,
  DoorOpen, Trophy, Gamepad2, Sparkles, Coins, Zap, Palette, SlidersHorizontal, Smile, Image,
  Volume2, Bell, Rocket, Shield, KeyRound, History, Settings, ChevronDown, Search, X, LogOut,
  type LucideIcon,
} from 'lucide-react';
import { navGroups } from '../lib/nav';
import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard, BarChart3, FileText, Users, Crown, Handshake, Gift, Store, Package, Tag,
  DoorOpen, Trophy, Gamepad2, Sparkles, Coins, Zap, Palette, SlidersHorizontal, Smile, Image,
  Volume2, Bell, Rocket, Shield, KeyRound, History, Settings,
};

function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-black text-white shadow-lg shadow-indigo-600/25">
        A
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-bold text-[var(--ink)]">{t('app.name')}</div>
          <div className="truncate text-[10px] font-medium text-[var(--dim)]">{t('app.subtitle')}</div>
        </div>
      )}
    </div>
  );
}

function NavBody({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return navGroups;
    return navGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) => t(it.label as keyof Dict).toLowerCase().includes(q) || it.to.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query, t]);

  const searching = query.trim().length > 0;

  return (
    <>
      <div className="px-3 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.nav')}
            aria-label={t('search.nav')}
            className="w-full rounded-xl border border-[var(--line)] bg-black/20 py-2 ps-9 pe-8 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-indigo-500 focus:outline-none light:bg-black/[0.03]"
          />
          {searching && (
            <button
              onClick={() => setQuery('')}
              aria-label={t('close')}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--dim)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <nav className="scroll-thin flex-1 overflow-y-auto px-2 pb-4">
        {groups.length === 0 && (
          <p className="px-3 py-6 text-center text-xs text-[var(--dim)]">{t('no.results')}</p>
        )}

        {groups.map((group, gi) => {
          const isClosed = !searching && closed[group.title];
          return (
            <div key={group.title} className={gi > 0 ? 'mt-4' : ''}>
              <button
                onClick={() => setClosed((c) => ({ ...c, [group.title]: !c[group.title] }))}
                aria-expanded={!isClosed}
                className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
              >
                <span className="truncate">{t(group.title as keyof Dict)}</span>
                <ChevronDown
                  className={`h-3 w-3 shrink-0 transition-transform ${isClosed ? 'rotate-90 flip-rtl' : ''}`}
                />
              </button>

              {!isClosed && (
                <div className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = ICONS[item.icon] ?? LayoutDashboard;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                            isActive
                              ? 'bg-indigo-500/12 text-indigo-300 light:bg-indigo-500/10 light:text-indigo-700'
                              : 'text-[var(--dim)] hover:bg-white/[0.05] hover:text-[var(--ink)] light:hover:bg-black/[0.04]'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              className={`absolute inset-y-2 start-0 w-[3px] rounded-full bg-indigo-500 transition-opacity ${
                                isActive ? 'opacity-100' : 'opacity-0'
                              }`}
                            />
                            <Icon className="h-[18px] w-[18px] shrink-0" />
                            <span className="truncate">{t(item.label as keyof Dict)}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </>
  );
}

export default function Sidebar({
  mobileOpen,
  onMobileClose,
  onLogout,
}: {
  mobileOpen: boolean;
  onMobileClose: () => void;
  onLogout: () => void;
}) {
  const { t, lang } = useI18n();
  const side = lang === 'ar' ? 'end-0' : 'start-0';
  const hidden = lang === 'ar' ? 'translate-x-full' : '-translate-x-full';

  return (
    <>
      {/* Mobile drawer */}
      <aside
        id="mobile-nav"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 z-50 flex w-72 max-w-[82vw] flex-col border-[var(--line)] bg-[var(--surface)] shadow-2xl transition-transform duration-300 ease-out lg:hidden ${side} ${
          mobileOpen ? 'translate-x-0' : hidden
        } ${lang === 'ar' ? 'border-s' : 'border-e'}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--line)] px-4">
          <Logo />
          <button
            onClick={onMobileClose}
            aria-label={t('close')}
            className="rounded-lg p-2 text-[var(--dim)] transition-colors hover:bg-white/5 hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavBody onNavigate={onMobileClose} />
        <div className="pb-safe shrink-0 border-t border-[var(--line)] p-3">
          <button
            onClick={onLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-rose-400 transition-colors hover:bg-rose-500/10"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>{t('sign.out')}</span>
          </button>
        </div>
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={`hidden w-64 shrink-0 flex-col border-[var(--line)] bg-[var(--surface)] lg:flex ${
          lang === 'ar' ? 'border-s' : 'border-e'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-[var(--line)] px-4">
          <Logo />
        </div>
        <NavBody />
        <div className="shrink-0 border-t border-[var(--line)] p-3">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-[var(--dim)] transition-colors hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>{t('sign.out')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
