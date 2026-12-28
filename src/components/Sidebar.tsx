import { NavLink, useParams } from 'react-router-dom';
import { useState } from 'react';
import {
  Grid2x2, MessageSquare, CheckSquare, Users, Settings, ChevronsLeft, Plus, LogOut, X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { projects } from '../lib/board';
import type { Dict } from '../lib/i18n';

const NAV = [
  { to: '/', label: 'nav.home', icon: Grid2x2, end: true },
  { to: '/messages', label: 'nav.messages', icon: MessageSquare },
  { to: '/my-tasks', label: 'nav.myTasks', icon: CheckSquare },
  { to: '/members', label: 'nav.members', icon: Users },
  { to: '/settings', label: 'nav.settings', icon: Settings },
];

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

function NavBody({ onNavigate, onCollapse }: { onNavigate?: () => void; onCollapse?: () => void }) {
  const { t } = useI18n();
  const { id } = useParams();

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

      <nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-2">
        <ul className="space-y-0.5">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--chip)] font-semibold text-[var(--ink)]'
                      : 'text-[var(--dim)] hover:bg-[var(--chip)] hover:text-[var(--ink)]'
                  }`
                }
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{t(item.label as keyof Dict)}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="my-4 border-t border-[var(--line)]" />

        <div className="mb-1 flex items-center justify-between px-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--dim)]">
            {t('nav.myProjects')}
          </span>
          <button
            aria-label={t('board.addProject')}
            className="rounded-md p-1 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <ul className="space-y-0.5">
          {projects.map((p) => {
            const active = id === p.id;
            return (
              <li key={p.id}>
                <NavLink
                  to={`/project/${p.id}`}
                  onClick={onNavigate}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                    active
                      ? 'bg-[var(--chip)] font-semibold text-[var(--ink)]'
                      : 'text-[var(--dim)] hover:bg-[var(--chip)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: p.tint }} />
                  <span className="truncate">{p.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 p-3">
        <div className="rounded-2xl bg-[var(--chip)] p-4 text-center">
          <div className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-amber-300 text-lg shadow-sm">
            💡
          </div>
          <div className="text-[13px] font-bold text-[var(--ink)]">{t('aside.title')}</div>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{t('aside.body')}</p>
          <button className="mt-3 w-full rounded-xl bg-[var(--surface)] px-3 py-2 text-[11px] font-semibold text-[var(--ink)] shadow-sm transition-colors hover:bg-white">
            {t('aside.cta')}
          </button>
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
      <aside
        id="mobile-nav"
        inert={!mobileOpen}
        className={`fixed inset-y-0 z-50 flex w-72 max-w-[82vw] flex-col border-[var(--line)] bg-[var(--surface)] transition-transform duration-300 ease-out lg:hidden ${side} ${
          mobileOpen ? 'translate-x-0' : hidden
        } ${lang === 'ar' ? 'border-s' : 'border-e'}`}
      >
        <button
          onClick={onMobileClose}
          aria-label={t('close')}
          className="absolute end-3 top-4 rounded-lg p-2 text-[var(--dim)] transition-colors hover:bg-[var(--chip)]"
        >
          <X className="h-5 w-5" />
        </button>
        <NavBody onNavigate={onMobileClose} />
        <div className="pb-safe shrink-0 border-t border-[var(--line)] p-3">
          <button
            onClick={onLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-rose-500 transition-colors hover:bg-rose-500/10"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>{t('sign.out')}</span>
          </button>
        </div>
      </aside>

      <aside
        className={`hidden w-64 shrink-0 flex-col bg-[var(--surface)] lg:flex ${
          lang === 'ar' ? 'border-s' : 'border-e'
        } border-[var(--line)]`}
      >
        <NavBody onCollapse={onCollapse} />
        <div className="shrink-0 border-t border-[var(--line)] p-3">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-[var(--dim)] transition-colors hover:bg-rose-500/10 hover:text-rose-500"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            <span>{t('sign.out')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
