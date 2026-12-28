import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PanelLeft } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { BottomNav } from './BottomNav';
import { logout } from '../lib/auth';
import { useI18n } from '../lib/i18n-context';

export default function Layout({ onLogout }: { onLogout: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const { t } = useI18n();

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[var(--bg)] lg:p-4">
      <div className="relative flex min-w-0 flex-1 overflow-hidden bg-[var(--surface)] lg:rounded-2xl lg:border lg:border-[var(--line)]">
        {!collapsed && (
          <Sidebar
            mobileOpen={mobileOpen}
            onMobileClose={() => setMobileOpen(false)}
            onCollapse={() => setCollapsed(true)}
            onLogout={() => {
              logout();
              onLogout();
            }}
          />
        )}

        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            aria-label={t('nav.collapse')}
            className="hidden w-14 shrink-0 items-center justify-center border-e border-[var(--line)] text-[var(--dim)] transition-colors hover:bg-[var(--chip)] lg:flex"
          >
            <PanelLeft className="h-4 w-4 flip-rtl" />
          </button>
        )}

        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <Header onMenuClick={() => setMobileOpen(true)} />
          {/* bottom padding clears the fixed tab bar on phones */}
          <main className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-3 pb-24 sm:px-5 sm:pb-24 lg:px-7 lg:pb-8">
            <Outlet />
          </main>
          <BottomNav onMore={() => setMobileOpen(true)} />
        </div>
      </div>
    </div>
  );
}
