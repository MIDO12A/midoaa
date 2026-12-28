import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, Mail, AlertCircle, Languages, ShieldCheck } from 'lucide-react';
import { login } from '../lib/auth';
import { useI18n } from '../lib/i18n-context';
import type { Dict } from '../lib/i18n';

export default function Login({ onSuccess }: { onSuccess: () => void }) {
  const { t, lang, setLang } = useI18n();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = login(identifier, password);
    if (!res.ok) {
      setError(t((res.errorKey ?? 'login.error') as keyof Dict));
      setLoading(false);
      return;
    }
    setTimeout(onSuccess, 300);
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[var(--bg)] p-4">
      <div className="pointer-events-none absolute -top-24 start-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-400/20 blur-[100px]" />

      <div className="absolute end-5 top-5 flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1">
        <Languages className="mx-1.5 h-3.5 w-3.5 text-[var(--dim)]" />
        {(['ar', 'en'] as const).map((code) => (
          <button
            key={code}
            onClick={() => setLang(code)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
              lang === code ? 'bg-[var(--brand)] text-white' : 'text-[var(--dim)] hover:text-[var(--ink)]'
            }`}
          >
            {code === 'ar' ? 'ع' : 'EN'}
          </button>
        ))}
      </div>

      <form
        onSubmit={submit}
        className="anim-up relative w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_10px_40px_-12px_rgba(20,20,40,0.14)] sm:p-8"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand)] shadow-lg shadow-indigo-500/25">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
              <path d="M4 18V8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10" />
              <circle cx="12" cy="12" r="2.4" fill="#fff" stroke="none" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--ink)]">{t('app.brand')}</h1>
          <p className="mt-1 text-xs font-medium text-[var(--dim)]">{t('app.tagline')}</p>
        </div>

        {error && (
          <div className="anim-in mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <label className="mb-4 block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('login.identifier')}
          </span>
          <div className="relative">
            <Mail className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t('login.identifierPh')}
              autoComplete="username"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] py-2.5 pe-3 ps-9 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
            {t('login.password')}
          </span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dim)]" />
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] py-2.5 pe-10 ps-9 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={t('login.password')}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] py-3 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 transition-transform active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            t('login.submit')
          )}
        </button>

        <p className="mt-4 text-center text-[10px] leading-relaxed text-[var(--dim)]">{t('login.hint')}</p>

        <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-[var(--line)] pt-4 text-[10px] text-[var(--dim)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t('login.secure')}
        </div>
      </form>
    </div>
  );
}
