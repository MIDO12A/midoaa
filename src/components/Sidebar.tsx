import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import {
  Grid2x2, Users, Mic, Gift, ChartColumn, Crown, TrendingUp, Award, Handshake,
  Store, Package, Tag, Sparkles, Send, Trophy, Gamepad2, Image, Volume2,
  Coins, Zap, CheckSquare, Palette, SlidersHorizontal, Smile, Bell, Rocket,
  Shield, KeyRound, Bug, Settings, ChevronsLeft, Plus, LogOut, X, Search,
  type LucideIcon,
} from 'lucide-react';
import { primaryNav, navGroups } from '../lib/nav';
import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

const ICONS: Record<string, LucideIcon> = {
  Grid2x2, Users, Mic, Gift, ChartColumn, Crown, TrendingUp, Award, Handshake,
  Store, Package, Tag, Sparkles, Send, Trophy, Gamepad2, Image, Volume2,
  Coins, Zap, CheckSquare, Palette, SlidersHorizontal, Smile, Bell, Rocket,
  Shield, KeyRound, Bug, Settings,
};

function Brand() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand)]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 18V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10" />
          <circle cx="12" cy="12" r="2.4" fill="#fff" stroke="none" />
        </svg>
      </div>
      <span className="truncate text-[15px] font-bold tracking-tight text-[var(--ink)]">
        {t('app.brand')}
      </span>
    </div>
  );
}

function Row({
  item,
  onNavigate,
}: {
  item: { to: string; label: string; icon: string };
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const Icon = ICONS[item.icon] ?? Grid2x2;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
          isActive
            ? 'bg-[var(--chip)] font-semibold text-[var(--ink)]'
            : 'text-[var(--dim)] hover:bg-[var(--chip)] hover:text-[var(--ink)] active:bg-[var(--chip)]'
        }`
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />
      <span className="truncate">{t(item.label as keyof Dict)}</span>
    </NavLink>
  );
}

function NavBody({ onNavigate, onCollapse }: { onNavigate?: () => void; onCollapse?: () => void }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();
  const filtered = q
    ? navGroups
        .map((g) => ({
          ...g,
          items: g.items.filter((it) => t(it.label as keyof Dict).toLowerCase().includes(q)),
        }))
        .filter((g) => g.items.length > 0)
    : navGroups;

  return (
    <>
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <Brand />
        {onCollapse && (
          <button
            onClick={onCollapse}
            aria-label={t('nav.collapse')}
            className="hidden rounded-lg p-1.5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] lg:block"
          >
            <ChevronsLeft className="h-4 w-4 flip-rtl" />
          </button>
        )}
      </div>

      <nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-3">
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.nav')}
            aria-label={t('search.nav')}
            className="w-full rounded-xl bg-[var(--chip)] py-2.5 pe-8 ps-9 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none"
          />
          {q && (
            <button
              onClick={() => setQuery('')}
              aria-label={t('close')}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-[var(--dim)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <ul className="space-y-0.5">
          {primaryNav.map((it) => (
            <li key={it.to}>
              <Row item={it} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        <div className="my-4 border-t border-[var(--line)]" />

        {filtered.length === 0 && (
          <p className="px-3 py-6 text-center text-xs text-[var(--dim)]">{t('no.results')}</p>
        )}

        {filtered.map((group) => {
          const isClosed = !q && closed[group.title];
          return (
            <div key={group.title} className="mb-3">
              <button
                onClick={() => setClosed((c) => ({ ...c, [group.title]: !c[group.title] }))}
                aria-expanded={!isClosed}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
              >
                <span className="truncate">{t(group.title as keyof Dict)}</span>
                <Plus className={`h-3 w-3 shrink-0 transition-transform ${isClosed ? '' : 'rotate-45'}`} />
              </button>
              {!isClosed && (
                <ul className="mt-1 space-y-0.5">
                  {group.items.map((it) => (
                    <li key={it.to}>
                      <Row item={it} onNavigate={onNavigate} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Tip card — hidden on short phone screens to save room */}
      <div className="hidden shrink-0 p-3 lg:block">
        <div className="rounded-2xl bg-[var(--chip)] p-4 text-center">
          <div className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-amber-300 text-lg shadow-sm">
            💡
          </div>
          <div className="text-[13px] font-bold text-[var(--ink)]">{t('aside.title')}</div>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{t('aside.body')}</p>
          <NavLink
            to="/notifications"
            className="mt-3 block w-full rounded-xl bg-[var(--surface)] px-3 py-2 text-[11px] font-semibold text-[var(--ink)] shadow-sm"
          >
            {t('aside.cta')}
          </NavLink>
        </div>
      </div>
    </>
  );
}

export default function Sidebar({
  mobileOpen,
  onMobileClose,
  onLogout,
  onCollapse,
}: {
  mobileOpen: boolean;
  onMobileClose: () => void;
  onLogout: () => void;
  onCollapse: () => void;
}) {
  const { t, lang } = useI18n();
  const side = lang === 'ar' ? 'end-0' : 'start-0';
  const hidden = lang === 'ar' ? 'translate-x-full' : '-translate-x-full';

  return (
    <>
      {/* phone drawer */}
      <aside
        id="mobile-nav"
        inert={!mobileOpen}
        className={`fixed inset-y-0 z-50 flex w-[86vw] max-w-xs flex-col bg-[var(--surface)] shadow-2xl transition-transform duration-300 ease-out lg:hidden ${side} ${
          mobileOpen ? 'translate-x-0' : hidden
        }`}
      >
        <button
          onClick={onMobileClose}
          aria-label={t('close')}
          className="absolute end-3 top-4 z-10 grid h-9 w-9 place-items-center rounded-lg text-[var(--dim)] transition-colors hover:bg-[var(--chip)] active:bg-[var(--chip)]"
        >
          <X className="h-5 w-5" />
        </button>
        <NavBody onNavigate={onMobileClose} />
        <div className="pb-safe shrink-0 border-t border-[var(--line)] p-3">
          <button
            onClick={onLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-rose-600 transition-colors hover:bg-rose-500/10 active:bg-rose-500/10 dark:text-rose-400"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>{t('sign.out')}</span>
          </button>
        </div>
      </aside>

      {/* desktop sidebar */}
      <aside
        className={`hidden w-64 shrink-0 flex-col bg-[var(--surface)] lg:flex ${
          lang === 'ar' ? 'border-s' : 'border-e'
        } border-[var(--line)]`}
      >
        <NavBody onCollapse={onCollapse} />
        <div className="shrink-0 border-t border-[var(--line)] p-3">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-[var(--dim)] transition-colors hover:bg-rose-500/10 hover:text-rose-600"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>{t('sign.out')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
