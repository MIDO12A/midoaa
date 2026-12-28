import { useLocation } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { Modal, Field } from '../components/Modal';
import { allNav } from '../lib/nav';
import type { Dict } from '../lib/i18n';

/**
 * Generic section screen: real title, real add/edit flow, and a clear note that
 * the table is ready to be wired to live data.
 */
export default function Section() {
  const { t } = useI18n();
  const { push } = useToast();
  const { pathname } = useLocation();

  const item = allNav.find((n) => n.to === pathname);
  const title = item ? t(item.label as keyof Dict) : t('nav.dashboard');

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  return (
    <>
      <div className="mb-4 mt-1 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--dim)]">{t('section.sub')}</p>
        </div>
        <button
          onClick={() => {
            setName('');
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('add.new')}
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand)]/10 text-[var(--brand)]">
            <Construction className="h-7 w-7" />
          </div>
          <h2 className="text-sm font-bold text-[var(--ink)]">{title}</h2>
          <p className="max-w-md text-xs leading-relaxed text-[var(--dim)]">{t('section.ready')}</p>
          <button
            onClick={() => push(t('toast.soon'), 'info')}
            className="mt-1 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--chip)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 flip-rtl" />
            {t('section.connect')}
          </button>
        </div>
      </div>

      <Modal
        open={open}
        title={`${t('add.new')} — ${title}`}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button
              onClick={() => {
                if (!name.trim()) {
                  push(t('form.nameRequired'), 'bad');
                  return;
                }
                push(t('form.created'));
                setOpen(false);
              }}
              className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white"
            >
              {t('form.save')}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)] hover:text-[var(--ink)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <Field label={t('form.name')} value={name} onChange={setName} />
      </Modal>
    </>
  );
}
