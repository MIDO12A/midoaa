import { useCallback, useRef, useState } from 'react';

/**
 * Reads a picked file into a data URL so the preview renders instantly with no
 * server. Returns the value a real uploader would hand back, so replacing this
 * with an API call breaks nothing downstream.
 */
export function useFilePicker() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const open = useCallback(() => inputRef.current?.click(), []);

  const readAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = () => reject(new Error('read failed'));
      fr.readAsDataURL(file);
    });

  /** Resolves with the chosen files as data URLs (empty when cancelled). */
  const pick = useCallback(
    (multiple = false) =>
      new Promise<{ name: string; url: string; size: number; type: string }[]>((resolve) => {
        const el = inputRef.current;
        if (!el) return resolve([]);
        el.multiple = multiple;
        el.onchange = async () => {
          const files = Array.from(el.files ?? []);
          if (files.length === 0) return resolve([]);
          setBusy(true);
          try {
            const out = await Promise.all(
              files.map(async (f) => ({
                name: f.name,
                url: await readAsDataUrl(f),
                size: f.size,
                type: f.type,
              })),
            );
            resolve(out);
          } finally {
            setBusy(false);
            el.value = '';
          }
        };
      }),
    [],
  );

  /** The hidden input every picker screen renders once. */
  const Input = ({ accept }: { accept?: string }) => (
    <input ref={inputRef} type="file" accept={accept} className="hidden" aria-hidden="true" tabIndex={-1} />
  );

  return { open, pick, busy, Input };
}

export function humanSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
