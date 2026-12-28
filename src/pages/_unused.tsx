import { I18nProvider } from '../lib/i18n-context';
import { useI18n } from '../lib/i18n-context';

export default function AgenciesHelp() {
  const { t } = useI18n();
  return <span className="hidden">{t('nav.agencies')}</span>;
}

export { I18nProvider };
