import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { logout } from '../lib/auth';

export default function Layout({ onLogout }: { onLogout: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[var(--bg)] p-0 lg:p-4">
      <div className="flex min-w-0 flex-1 overflow-hidden rounded-none bg-[var(--surface)] lg:rounded-2xl lg:border lg:border-[var(--line)]">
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
            aria-label="Expand sidebar"
            className="hidden w-14 shrink-0 items-center justify-center border-e border-[var(--line)] text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] lg:flex"
          >
            »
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
          <main className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-3 pb-4 sm:px-5 lg:px-7">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
