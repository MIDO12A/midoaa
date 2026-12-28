import { useState } from 'react';
import { ImageIcon, Trash2, Upload } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { humanSize, useFilePicker } from '../lib/upload';

/** A single image slot: click to pick from the device, preview, replace, clear. */
export function ImageSlot({
  label,
  url,
  onChange,
  aspect = '16 / 9',
  hint,
}: {
  label: string;
  url?: string;
  onChange: (url: string, meta?: { name: string; size: number }) => void;
  aspect?: string;
  hint?: string;
}) {
  const { t } = useI18n();
  const { pick, busy, Input } = useFilePicker();

  return (
    <div className="mb-3">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
        {label}
      </span>

      <div
        className="group relative overflow-hidden rounded-xl border border-dashed border-[var(--line)] bg-[var(--chip)]"
        style={{ aspectRatio: aspect }}
      >
        {url ? (
          <img src={url} alt={label} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[var(--dim)]">
            <ImageIcon className="h-7 w-7 opacity-50" />
            <span className="text-[11px]">{t('up.noImage')}</span>
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={async () => {
              const [f] = await pick();
              if (f) onChange(f.url, { name: f.name, size: f.size });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-slate-900"
          >
            <Upload className="h-3.5 w-3.5" />
            {busy ? t('up.reading') : url ? t('up.replace') : t('up.choose')}
          </button>
          {url && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-[11px] font-bold text-white"
              aria-label={t('up.remove')}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {hint && <p className="mt-1 text-[10px] text-[var(--dim)]">{hint}</p>}
      <Input />
    </div>
  );
}

/** Multi-file drop area used by the media library and gift artwork. */
export function DropArea({
  onFiles,
}: {
  onFiles: (files: { name: string; url: string; size: number; type: string }[]) => void;
}) {
  const { t } = useI18n();
  const { pick, busy, Input } = useFilePicker();

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={async (e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files ?? []);
        if (files.length === 0) return;
        const out = await Promise.all(
          files.map(
            (f) =>
              new Promise<{ name: string; url: string; size: number; type: string }>((resolve) => {
                const fr = new FileReader();
                fr.onload = () => resolve({ name: f.name, url: String(fr.result), size: f.size, type: f.type });
                fr.readAsDataURL(f);
              }),
          ),
        );
        onFiles(out);
      }}
      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--chip)] px-4 py-8 text-center"
    >
      <Upload className="h-6 w-6 text-[var(--dim)]" />
      <p className="text-[12px] text-[var(--dim)]">{t('up.dragHint')}</p>
      <button
        type="button"
        onClick={async () => {
          const files = await pick(true);
          if (files.length) onFiles(files);
        }}
        className="rounded-xl bg-[var(--brand)] px-4 py-2 text-[11px] font-bold text-white"
      >
        {busy ? t('up.reading') : t('up.chooseFiles')}
      </button>
      <Input />
    </div>
  );
}

/** Small list of uploaded files with size and a remove action. */
export function FileList({
  files,
  onRemove,
}: {
  files: { id: string; name: string; size: number; url: string; type: string }[];
  onRemove: (id: string) => void;
}) {
  const { t } = useI18n();
  if (files.length === 0)
    return <p className="py-4 text-center text-[11px] text-[var(--dim)]">{t('up.none')}</p>;

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {files.map((f) => (
        <li key={f.id} className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <div className="relative aspect-[4/3] bg-[var(--chip)]">
            <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(f.id)}
              aria-label={t('up.remove')}
              className="absolute end-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-lg bg-black/60 text-white backdrop-blur"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="p-2">
            <p className="truncate text-[11px] font-semibold text-[var(--ink)]">{f.name}</p>
            <p className="font-mono text-[10px] text-[var(--dim)]">{humanSize(f.size)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A generic text input used across the settings surfaces. */
export function TextInput({
  label,
  value,
  onChange,
  type = 'text',
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="mb-3 block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[var(--dim)]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none"
      />
      {hint && <span className="mt-1 block text-[10px] text-[var(--dim)]">{hint}</span>}
    </label>
  );
}
