import { useState } from 'react';
import { Sun, Moon, Languages, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useTheme } from '../lib/theme-context';
import { PageHead, Card, CardHead } from '../components/ui';

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-indigo-600' : 'bg-white/10 light:bg-black/15'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? 'start-[22px]' : 'start-0.5'
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const { t, lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const [appName, setAppName] = useState('Ahla Live');
  const [email, setEmail] = useState('support@ahla.live');
  const [maintenance, setMaintenance] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <PageHead title={t('page.settings.title')} sub={t('page.settings.sub')} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title={t('settings.general')} />
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
                {t('settings.appName')}
              </span>
              <input
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-indigo-500 focus:outline-none light:bg-black/[0.03]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
                {t('settings.supportEmail')}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--ink)] focus:border-indigo-500 focus:outline-none light:bg-black/[0.03]"
              />
            </label>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--line)] p-3.5">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--ink)]">{t('settings.maintenance')}</div>
                <div className="text-[10px] text-[var(--dim)]">{t('settings.maintenanceHint')}</div>
              </div>
              <Toggle checked={maintenance} onChange={setMaintenance} label={t('settings.maintenance')} />
            </div>
          </div>
        </Card>

        <Card>
          <CardHead title={t('settings.appearance')} />

          <div className="mb-4">
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
              {t('settings.theme')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['light', 'dark'] as const).map((th) => (
                <button
                  key={th}
                  onClick={() => setTheme(th)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    theme === th
                      ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-400'
                      : 'border-[var(--line)] text-[var(--dim)] hover:text-[var(--ink)]'
                  }`}
                >
                  {th === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {t(th === 'light' ? 'settings.light' : 'settings.dark')}
                  {theme === th && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
              {t('settings.language')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {([
                ['ar', 'العربية'],
                ['en', 'English'],
              ] as const).map(([code, label]) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    lang === code
                      ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-400'
                      : 'border-[var(--line)] text-[var(--dim)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Languages className="h-4 w-4" />
                  {label}
                  {lang === code && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={save}
          className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition-transform active:scale-[0.98]"
        >
          {t('settings.save')}
        </button>
        {saved && <span className="anim-in text-xs font-semibold text-emerald-400">{t('settings.saved')}</span>}
      </div>
    </>
  );
}
