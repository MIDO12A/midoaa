import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { dict, type Lang, type Dict } from './i18n';

interface I18nValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof Dict) => string;
}

const Ctx = createContext<I18nValue>({
  lang: 'ar',
  setLang: () => {},
  t: (k) => String(k),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const s = localStorage.getItem('admin_lang');
    return s === 'en' ? 'en' : 'ar';
  });

  useEffect(() => {
    localStorage.setItem('admin_lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const value: I18nValue = {
    lang,
    setLang,
    t: (key) => dict[lang][key] ?? String(key),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
