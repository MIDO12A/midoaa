import { useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { Search, Menu, Languages, Sun, Moon, Bell, X, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useTheme } from '../lib/theme-context';
import { navGroups } from '../lib/nav';
import type { Dict } from '../lib/i18n';

function currentTitleKey(pathname: string): string | null {
  for (const g of navGroups) {
    for (const it of g.items) {
      if (it.to === pathname) return it.label;
    }
  }
  return null;
}

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { pathname } = useLocation();
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();

  const [langOpen, setLangOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const langRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const titleKey = currentTitleKey(pathname);
  const title = titleKey ? t(titleKey as keyof Dict) : t('nav.dashboard');

  useEffect(() => {
    setLangOpen(false);
    setSearchOpen(false);
    setQuery('');
  }, [pathname]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const results = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return navGroups
      .flatMap((g) => g.items)
      .filter((it) => t(it.label as keyof Dict).toLowerCase().includes(q))
      .slice(0, 6);
  })();

  return (
    <header className="z-30 shrink-0 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-xl">
      {/* search overlay */}
      {searchOpen && (
        <div className="anim-in border-b border-[var(--line)] bg-[var(--surface)] p-3">
          <div className="relative mx-auto w-full max-w-2xl">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
              placeholder={t('search.global')}
              aria-label={t('search.global')}
              className="w-full rounded-xl border border-[var(--line)] bg-black/20 py-2.5 ps-10 pe-10 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-indigo-500 focus:outline-none light:bg-black/[0.03]"
            />
            <button
              onClick={() => setSearchOpen(false)}
              aria-label={t('close')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--dim)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {query.trim() && (
            <div className="mx-auto mt-2 w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--elevated)]">
              {results.length === 0 ? (
                <p className="px-4 py-4 text-center text-xs text-[var(--dim)]">{t('no.results')}</p>
              ) : (
                results.map((r) => (
                  <a
                    key={r.to}
                    href={r.to}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-2.5 text-xs text-[var(--ink)] last:border-0 hover:bg-white/[0.05]"
                  >
                    <span className="text-[var(--dim)]">↗</span>
                    {t(r.label as keyof Dict)}
                  </a>
                ))
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            onClick={onMenuClick}
            aria-label={t('search.nav')}
            className="-ms-1 rounded-xl p-2.5 text-[var(--ink)] transition-colors hover:bg-white/[0.06] active:scale-95 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav aria-label="breadcrumb" className="flex min-w-0 items-center gap-2">
            <span className="hidden text-[11px] font-bold uppercase tracking-wider text-[var(--dim)] md:inline">
              {t('app.name')}
            </span>
            <span className="hidden text-[var(--dim)] md:inline">/</span>
            <h1 className="truncate text-sm font-bold text-[var(--ink)] sm:text-base">{title}</h1>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => setSearchOpen((s) => !s)}
            aria-label={t('search')}
            className="rounded-xl p-2.5 text-[var(--dim)] transition-colors hover:bg-white/[0.06] hover:text-[var(--ink)]"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            onClick={toggle}
            aria-label={theme === 'dark' ? t('settings.light') : t('settings.dark')}
            className="rounded-xl p-2.5 text-[var(--dim)] transition-colors hover:bg-white/[0.06] hover:text-[var(--ink)]"
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <button
            aria-label={t('nav.notifications')}
            className="relative hidden rounded-xl p-2.5 text-[var(--dim)] transition-colors hover:bg-white/[0.06] hover:text-[var(--ink)] sm:block"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute end-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>

          <div ref={langRef} className="relative">
            <button
              onClick={() => setLangOpen((o) => !o)}
              aria-label={t('settings.language')}
              aria-expanded={langOpen}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] px-2.5 py-2 text-[11px] font-bold text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
            >
              <Languages className="h-4 w-4" />
              <span className="uppercase">{lang}</span>
            </button>
            {langOpen && (
              <div className="anim-in absolute end-0 z-50 mt-2 min-w-[9rem] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--elevated)] shadow-2xl">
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
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-xs transition-colors ${
                      lang === code
                        ? 'font-bold text-indigo-400'
                        : 'text-[var(--dim)] hover:bg-white/[0.05] hover:text-[var(--ink)]'
                    }`}
                  >
                    {label}
                    {lang === code && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ms-1 hidden items-center gap-2.5 border-s border-[var(--line)] ps-3 lg:flex">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-tr from-indigo-500 to-rose-500 text-[11px] font-bold text-white select-none">
              A
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-[var(--ink)]">Admin</div>
              <div className="text-[10px] text-[var(--dim)]">{t('admin.role')}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
