import { useRef, useState, useEffect } from 'react';
import {
  Search, Menu, Calendar, MessageSquare, Bell, ChevronDown,
  Sun, Moon, Languages, Check,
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

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const { push } = useToast();
  const { pathname } = useLocation();

  const [langOpen, setLangOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => setQuery(''), [pathname]);

  const current = allNav.find((n) => n.to === pathname);
  const title = current ? t(current.label as keyof Dict) : t('nav.dashboard');

  const results = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allNav
      .filter((n) => t(n.label as keyof Dict).toLowerCase().includes(q))
      .slice(0, 7);
  })();

  return (
    <header className="relative z-30 shrink-0 bg-[var(--surface)]">
      <div className="flex h-16 items-center gap-3 px-3 sm:px-5 lg:px-7">
        <button
          onClick={onMenuClick}
          aria-label={t('nav.menu')}
          className="-ms-1 rounded-xl p-2.5 text-[var(--ink)] transition-colors hover:bg-[var(--chip)] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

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

        <div className="ms-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <span className="me-1 hidden text-[12px] text-[var(--dim)] xl:inline">{title}</span>

          <button
            aria-label={t('nav.calendar')}
            className="hidden rounded-full p-2.5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] sm:block"
          >
            <Calendar className="h-[18px] w-[18px]" />
          </button>
          <button
            aria-label={t('nav.messages')}
            className="hidden rounded-full p-2.5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] sm:block"
          >
            <MessageSquare className="h-[18px] w-[18px]" />
          </button>
          <button
            aria-label={t('nav.notifications')}
            className="relative rounded-full p-2.5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)]"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute end-2 top-2 grid h-3.5 w-3.5 place-items-center rounded-full bg-rose-500 text-[8px] font-bold text-white">
              5
            </span>
          </button>

          <button
            onClick={toggle}
            aria-label={theme === 'light' ? t('settings.dark') : t('settings.light')}
            className="rounded-full p-2.5 text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)]"
          >
            {theme === 'light' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          </button>

          <div ref={ref} className="relative">
            <button
              onClick={() => setLangOpen((o) => !o)}
              aria-label={t('settings.language')}
              aria-expanded={langOpen}
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold uppercase text-[var(--dim)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--ink)] sm:flex"
            >
              <Languages className="h-4 w-4" />
              {lang}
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
            className="flex items-center gap-2.5 rounded-full pe-1 ps-1 sm:pe-2"
          >
            <span className="hidden text-end leading-tight lg:block">
              <span className="block text-[13px] font-bold text-[var(--ink)]">Admin</span>
              <span className="block text-[10px] text-[var(--dim)]">{t('admin.role')}</span>
            </span>
            <Avatar name="Admin" size={36} />
            <ChevronDown className="hidden h-4 w-4 text-[var(--dim)] sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
