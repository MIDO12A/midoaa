import { useMemo, useState } from 'react';
import { Trash2, Copy, Check, Search, X, Download } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { DropArea, FileList } from '../components/ImageUpload';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

interface MediaRow {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export default function Media() {
  const { t } = useI18n();
  const { push } = useToast();
  // useCollection returns an object — destructure its fields, not a tuple.
  const { items, add, remove, setItems } = useCollection<MediaRow>('data:mediaLib', []);

  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [showData, setShowData] = useState<MediaRow | null>(null);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((f) => f.name.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const totalSize = items.reduce((s, f) => s + f.size, 0);

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('media.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('media.sub')}</p>
        </div>
        <span className="rounded-xl border border-[var(--line)] px-3.5 py-2 text-[11px] font-bold text-[var(--dim)]">
          {items.length} {t('tbl.items')} · {(totalSize / 1024 / 1024).toFixed(1)} MB
        </span>
      </div>

      <div className="mb-4">
        <DropArea onFiles={(files) => files.forEach((f) => add({ id: newId(), ...f }))} />
      </div>

      {items.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dim)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('tbl.searchPh')}
              aria-label={t('tbl.searchPh')}
              className={`${INPUT} ps-9 pe-8`}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label={t('close')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--dim)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => {
              setItems([]);
              push(t('up.cleared'), 'bad');
            }}
            className="ms-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t('up.clearAll')}
          </button>
        </div>
      )}

      <FileList files={data} onRemove={remove} />

      {data.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {data.map((f) => (
            <div key={f.id} className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2">
              <span className="max-w-[10rem] truncate text-[11px] font-semibold text-[var(--ink)]">{f.name}</span>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(f.url);
                    setCopied(f.id);
                    push(t('toast.copied'), 'info');
                    setTimeout(() => setCopied(null), 1500);
                  } catch {
                    setShowData(f);
                  }
                }}
                aria-label={t('media.copy')}
                className="grid h-7 w-7 place-items-center rounded-lg text-[var(--dim)] hover:text-[var(--ink)]"
              >
                {copied === f.id ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <a
                href={f.url}
                download={f.name}
                aria-label={t('media.download')}
                className="grid h-7 w-7 place-items-center rounded-lg text-[var(--dim)] hover:text-[var(--ink)]"
              >
                <Download className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}

      {showData && (
        <div className="mt-4 rounded-xl border border-[var(--line)] p-3">
          <p className="mb-1 text-[11px] font-bold text-[var(--dim)]">{t('media.dataUrl')}</p>
          <textarea readOnly rows={3} value={showData.url} className={`${INPUT} resize-none font-mono text-[10px]`} />
        </div>
      )}
    </>
  );
}
