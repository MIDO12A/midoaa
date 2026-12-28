import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PanelLeft } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { logout } from '../lib/auth';
import { useI18n } from '../lib/i18n-context';

/**
 * Two independent pieces of state, one per layout:
 *  - drawerOpen : the phone overlaid menu (default closed)
 *  - railOpen   : the desktop sidebar (default open, collapsible to a rail)
 * They never share state, so toggling one can't break the other.
 */
export default function Layout({ onLogout }: { onLogout: () => void }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(true);
  const { pathname } = useLocation();
  const { t } = useI18n();

  /* Navigating always closes the phone drawer. */
  useEffect(() => setDrawerOpen(false), [pathname]);

  /* Freeze the page behind the phone drawer. */
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[var(--bg)] lg:p-4">
      <div className="relative flex min-w-0 flex-1 overflow-hidden bg-[var(--surface)] lg:rounded-2xl lg:border lg:border-[var(--line)]">
        {/* Desktop sidebar: full panel, or a narrow rail with an expand button. */}
        {railOpen ? (
          <Sidebar
            drawerOpen={drawerOpen}
            onDrawerClose={() => setDrawerOpen(false)}
            onCollapse={() => setRailOpen(false)}
            onLogout={() => {
              logout();
              onLogout();
            }}
          />
        ) : (
          <button
            onClick={() => setRailOpen(true)}
            aria-label={t('nav.open')}
            title={t('nav.open')}
            className="hidden w-14 shrink-0 flex-col items-center gap-3 border-e border-[var(--line)] pt-5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] lg:flex"
          >
            <PanelLeft className="h-4 w-4 flip-rtl" />
            <span className="text-lg">💡</span>
          </button>
        )}

        {/* Phone drawer backdrop */}
        {drawerOpen && (
          <div
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            onMenuClick={() => setDrawerOpen(true)}
            onSidebarToggle={() => setRailOpen((v) => !v)}
            railOpen={railOpen}
          />
          <main className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-3 pb-6 sm:px-5 lg:px-7 lg:pb-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
