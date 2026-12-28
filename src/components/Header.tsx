import { useRef, useState, useEffect } from 'react';
import {
  Search, Menu, Bell, Sun, Moon, Languages, Check, PanelLeft,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../lib/i18n-context';
import { useTheme } from '../lib/theme-context';
import { useToast } from '../lib/toast';
import { avatarTint, initials } from '../lib/format';
import { allNav } from '../lib/nav';
import type { Dict } from '../lib/i18n';

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      title={name}
      style={{ width: size, height: size, background: avatarTint(name) }}
      className="grid shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ring-2 ring-[var(--surface)]"
    >
      {initials(name)}
    </span>
  );
}

export default function Header({
  onMenuClick,
  onSidebarToggle,
  railOpen,
}: {
  onMenuClick: () => void;
  onSidebarToggle: () => void;
  railOpen: boolean;
}) {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const { push } = useToast();
  const { pathname } = useLocation();

  const [langOpen, setLangOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setQuery('');
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const current = allNav.find((n) => n.to === pathname);
  const title = current ? t(current.label as keyof Dict) : t('nav.dashboard');

  const results = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allNav.filter((n) => t(n.label as keyof Dict).toLowerCase().includes(q)).slice(0, 7);
  })();

  return (
    <header className="relative z-30 shrink-0 border-b border-[var(--line)] bg-[var(--surface)] lg:border-0">
      <div className="flex h-14 items-center gap-2 px-2 sm:h-16 sm:gap-3 sm:px-5 lg:px-7">
        {/* Phone: open the drawer */}
        <button
          onClick={onMenuClick}
          aria-label={t('nav.menu')}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--ink)] transition-colors hover:bg-[var(--chip)] active:bg-[var(--chip)] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop: show or hide the sidebar */}
        <button
          onClick={onSidebarToggle}
          aria-label={railOpen ? t('nav.collapse') : t('nav.open')}
          title={railOpen ? t('nav.collapse') : t('nav.open')}
          className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] lg:grid"
        >
          <PanelLeft className="h-[18px] w-[18px] flip-rtl" />
        </button>

        {/* Phone: current page name */}
        <h1 className="min-w-0 flex-1 truncate text-[15px] font-bold text-[var(--ink)] sm:hidden">
          {title}
        </h1>

        <div className="relative hidden min-w-0 flex-1 items-center sm:flex">
          <Search className="pointer-events-none absolute start-4 h-4 w-4 text-[var(--dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.anything')}
            aria-label={t('search.anything')}
            className="w-full max-w-md rounded-full bg-[var(--chip)] py-2.5 pe-4 ps-11 text-[13px] text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none"
          />
          {query.trim() && (
            <div className="anim-pop absolute top-full z-50 mt-2 w-full max-w-md overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--elevated)] shadow-xl">
              {results.length === 0 ? (
                <p className="px-4 py-4 text-center text-xs text-[var(--dim)]">{t('no.results')}</p>
              ) : (
                results.map((r) => (
                  <a
                    key={r.to}
                    href={r.to}
                    onClick={() => setQuery('')}
                    className="block border-b border-[var(--line)] px-4 py-2.5 text-xs text-[var(--ink)] last:border-0 hover:bg-[var(--chip)]"
                  >
                    {t(r.label as keyof Dict)}
                  </a>
                ))
              )}
            </div>
          )}
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          <button
            onClick={() => setSearchOpen((s) => !s)}
            aria-label={t('search')}
            className="grid h-10 w-10 place-items-center rounded-xl text-[var(--dim)] transition-colors hover:bg-[var(--chip)] active:bg-[var(--chip)] sm:hidden"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            onClick={toggle}
            aria-label={theme === 'light' ? t('settings.dark') : t('settings.light')}
            className="grid h-10 w-10 place-items-center rounded-xl text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] active:bg-[var(--chip)]"
          >
            {theme === 'light' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          </button>

          <button
            aria-label={t('nav.notifications')}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] active:bg-[var(--chip)]"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute end-1.5 top-1.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-rose-500 text-[8px] font-bold text-white">
              5
            </span>
          </button>

          <div ref={ref} className="relative">
            <button
              onClick={() => setLangOpen((o) => !o)}
              aria-label={t('settings.language')}
              aria-expanded={langOpen}
              className="grid h-10 w-10 place-items-center rounded-xl text-[11px] font-bold uppercase text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] sm:flex sm:w-auto sm:gap-1.5 sm:px-3"
            >
              <Languages className="h-[18px] w-[18px] sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">{lang}</span>
            </button>
            {langOpen && (
              <div className="anim-pop absolute end-0 z-50 mt-2 min-w-[9rem] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--elevated)] shadow-xl">
                {([
                  ['ar', 'العربية'],
                  ['en', 'English'],
                ] as const).map(([code, label]) => (
                  <button
                    key={code}
                    onClick={() => {
                      setLang(code);
                      setLangOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-xs transition-colors hover:bg-[var(--chip)] ${
                      lang === code ? 'font-bold text-[var(--brand)]' : 'text-[var(--dim)]'
                    }`}
                  >
                    {label}
                    {lang === code && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => push(t('toast.soon'), 'info')}
            aria-label={t('admin.role')}
            className="ms-0.5 grid h-10 w-10 place-items-center rounded-full sm:ms-1"
          >
            <Avatar name="Admin" size={32} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="anim-in border-t border-[var(--line)] px-3 py-2.5 sm:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
              placeholder={t('search.anything')}
              aria-label={t('search.anything')}
              className="w-full rounded-xl bg-[var(--chip)] py-2.5 pe-4 ps-10 text-[13px] text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none"
            />
          </div>
          {query.trim() && (
            <div className="mt-2 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--elevated)]">
              {results.length === 0 ? (
                <p className="px-4 py-4 text-center text-xs text-[var(--dim)]">{t('no.results')}</p>
              ) : (
                results.map((r) => (
                  <a
                    key={r.to}
                    href={r.to}
                    onClick={() => setSearchOpen(false)}
                    className="block border-b border-[var(--line)] px-4 py-3 text-xs text-[var(--ink)] last:border-0 hover:bg-[var(--chip)]"
                  >
                    {t(r.label as keyof Dict)}
                  </a>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
