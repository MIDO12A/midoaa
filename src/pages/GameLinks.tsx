import { useState } from 'react';
import { Plus, Trash2, Pencil, RefreshCw, Link2, Percent, CircleCheck, CircleX } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection, newId } from '../lib/store';
import { Modal } from '../components/Modal';
import { TextInput } from '../components/ImageUpload';
import { Badge } from '../components/ui';
import { seedGameLinks, type GameLinkRow } from '../lib/ops';

const blank = (): GameLinkRow => ({
  id: newId(), name: '', provider: '', baseUrl: '', apiKey: '',
  rtpPercent: 94, currency: 'USD', synced: false, lastSync: '—', active: true,
});

export default function GameLinks() {
  const { t } = useI18n();
  const { push } = useToast();
  const links = useCollection<GameLinkRow>('data:gameLinks', seedGameLinks);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GameLinkRow | null>(null);
  const [form, setForm] = useState<GameLinkRow>(blank());
  const [syncing, setSyncing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<GameLinkRow | null>(null);

  const save = () => {
    if (!form.name.trim()) return push(t('form.nameRequired'), 'bad');
    if (editing) {
      links.update(editing.id, form);
      push(t('form.updated'));
    } else {
      links.add(form);
      push(t('form.created'));
    }
    setOpen(false);
  };

  /**
   * Provider sync. A live deployment would call the provider here; the demo
   * validates the endpoint then stamps a fresh sync time.
   */
  const sync = (row: GameLinkRow) => {
    setSyncing(row.id);
    const ok = /^https:\/\/[^\s]+$/.test(row.baseUrl.trim());
    setTimeout(() => {
      if (!ok) {
        push(t('gl.syncFailed'), 'bad');
      } else {
        links.update(row.id, {
          ...row,
          synced: true,
          lastSync: new Date().toISOString().slice(0, 16).replace('T', ' '),
        });
        push(t('gl.syncDone'));
      }
      setSyncing(null);
    }, 800);
  };

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('gl.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('gl.sub')}</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm(blank());
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t('gl.add')}
        </button>
      </div>

      <ul className="space-y-3">
        {links.items.map((l) => (
          <li key={l.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-[14px] font-bold text-[var(--ink)]">{l.name}</h3>
                  <Badge tone="neutral">{l.provider}</Badge>
                  <Badge tone={l.active ? 'good' : 'neutral'}>
                    {l.active ? t('status.active') : t('status.inactive')}
                  </Badge>
                </div>
                <p className="mt-1 truncate font-mono text-[10px] text-[var(--dim)]">{l.baseUrl || '—'}</p>

                <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-[var(--dim)]">
                  <span className="inline-flex items-center gap-1">
                    <Percent className="h-3 w-3" />
                    RTP {l.rtpPercent}%
                  </span>
                  <span className="font-mono">{l.currency}</span>
                  <span className="inline-flex items-center gap-1">
                    {l.synced ? (
                      <CircleCheck className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <CircleX className="h-3 w-3 text-rose-500" />
                    )}
                    {t('gl.lastSync')} {l.lastSync}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-1.5">
                <button
                  onClick={() => sync(l)}
                  disabled={syncing === l.id}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 text-[11px] font-bold text-[var(--dim)] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${syncing === l.id ? 'animate-spin' : ''}`} />
                  {t('gl.sync')}
                </button>
                <button
                  onClick={() => {
                    setEditing(l);
                    setForm({ ...l });
                    setOpen(true);
                  }}
                  aria-label={t('tbl.edit')}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--brand)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setConfirm(l)}
                  aria-label={t('tbl.delete')}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
        <p className="text-[11px] leading-relaxed text-[var(--dim)]">{t('gl.note')}</p>
      </div>

      <Modal
        open={open}
        title={editing ? t('gl.edit') : t('gl.add')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button onClick={save} className="flex-1 rounded-xl bg-[var(--brand)] py-2.5 text-xs font-bold text-white">
              {t('form.save')}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <TextInput label={t('gl.name')} value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
        <TextInput label={t('gl.provider')} value={form.provider} onChange={(v) => setForm((f) => ({ ...f, provider: v }))} />
        <TextInput label={t('gl.baseUrl')} value={form.baseUrl} onChange={(v) => setForm((f) => ({ ...f, baseUrl: v }))} />
        <TextInput label={t('gl.apiKey')} value={form.apiKey} onChange={(v) => setForm((f) => ({ ...f, apiKey: v }))} hint={t('gl.apiKeyHint')} />
        <div className="grid grid-cols-2 gap-3">
          <TextInput
            label={t('gl.rtp')}
            type="number"
            value={form.rtpPercent}
            onChange={(v) => setForm((f) => ({ ...f, rtpPercent: Number(v) || 0 }))}
            hint={t('gl.rtpHint')}
          />
          <TextInput label={t('set.currency')} value={form.currency} onChange={(v) => setForm((f) => ({ ...f, currency: v }))} />
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            className="h-4 w-4 accent-indigo-600"
          />
          <span className="text-xs font-bold text-[var(--ink)]">{t('status.active')}</span>
        </label>
      </Modal>

      <Modal
        open={!!confirm}
        title={t('form.confirmDelete')}
        onClose={() => setConfirm(null)}
        footer={
          <>
            <button
              onClick={() => {
                if (confirm) links.remove(confirm.id);
                push(t('form.deleted'), 'bad');
                setConfirm(null);
              }}
              className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
            >
              {t('form.delete')}
            </button>
            <button
              onClick={() => setConfirm(null)}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
            >
              {t('form.cancel')}
            </button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink)]">
          {t('form.deleteBody')} <strong>{confirm?.name}</strong>؟
        </p>
      </Modal>
    </>
  );
}
