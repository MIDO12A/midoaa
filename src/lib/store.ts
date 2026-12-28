import { useCallback, useEffect, useState } from 'react';

/**
 * A tiny persistent store so every screen edits real, surviving data with no
 * backend. Swap the two functions in `read`/`write` for API calls and the whole
 * dashboard keeps working unchanged.
 */
const PREFIX = 'ahla_ui:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota or private mode — the in-memory copy still works for this session */
  }
}

/**
 * useCollection — a list that any screen can add to, edit, remove from and
 * reset. Persisted per key, so edits survive a reload.
 */
export function useCollection<T extends { id: string }>(key: string, seed: T[]) {
  const [items, setItems] = useState<T[]>(() => read(key, seed));

  useEffect(() => {
    write(key, items);
  }, [key, items]);

  const add = useCallback((item: T) => setItems((s) => [item, ...s]), []);

  const update = useCallback(
    (id: string, next: T) => setItems((s) => s.map((x) => (x.id === id ? next : x))),
    [],
  );

  const remove = useCallback((id: string) => setItems((s) => s.filter((x) => x.id !== id)), []);

  const reset = useCallback(() => setItems(seed), [seed]);

  return { items, setItems, add, update, remove, reset };
}

/** A single persisted value — used by the settings screen. */
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));

  useEffect(() => {
    write(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
