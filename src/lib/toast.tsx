import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface Toast {
  id: number;
  text: string;
  tone: 'good' | 'bad' | 'info';
}

interface ToastValue {
  push: (text: string, tone?: Toast['tone']) => void;
}

const Ctx = createContext<ToastValue>({ push: () => {} });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);

  const push = (text: string, tone: Toast['tone'] = 'good') => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, text, tone }]);
    setTimeout(() => setItems((s) => s.filter((i) => i.id !== id)), 2600);
  };

  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-20 start-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2 lg:bottom-6 lg:start-6 lg:translate-x-0">
        {items.map((i) => (
          <div
            key={i.id}
            role="status"
            className={`anim-up rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-xl ${
              i.tone === 'good'
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                : i.tone === 'bad'
                  ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                  : 'border-[var(--line)] bg-[var(--elevated)] text-[var(--ink)]'
            }`}
          >
            {i.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}

export function useEsc(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [active, onClose]);
}
