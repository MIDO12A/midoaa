import { useMemo, useState } from 'react';
import { Search, X, Download, Shield, AlertTriangle, Ban, Trash2 } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { useToast } from '../lib/toast';
import { useCollection } from '../lib/store';
import { Badge } from '../components/ui';
import { seedAudit, ACTIONS, type AuditRow } from '../lib/audit';
import { USE_KEYS } from '../lib/settings';
import { avatarTint, initials } from '../lib/format';

const INPUT =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

/** Minimal CSV writer — quote every field and escape embedded quotes. */
function toCsv(rows: AuditRow[]) {
  const head = ['id', 'admin', 'email', 'action', 'target', 'targetId', 'detail', 'ip', 'at', 'level'];
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  const body = rows.map((r) =>
    [r.id, r.adminName, r.adminEmail, r.action, r.target, r.targetId, r.detail, r.ip, r.at, r.level]
      .map(esc)
      .join(','),
  );
  return [head.join(','), ...body].join('\n');
}

function download(name: string, text: string) {
  const blob = new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const levelTone: Record<string, 'neutral' | 'warn' | 'bad'> = {
  info: 'neutral',
  warn: 'warn',
  danger: 'bad',
};

const levelIcon: Record<string, typeof Shield> = {
  info: Shield,
  warn: AlertTriangle,
  danger: Ban,
};

export default function AuditLog() {
  const { t } = useI18n();
  const { push } = useToast();
  const log = useCollection<AuditRow>(USE_KEYS.audit, seedAudit);

  const [query, setQuery] = useState('');
  const [admin, setAdmin] = useState('');
  const [action, setAction] = useState('');
  const [level, setLevel] = useState('');
  const [tab, setTab] = useState<'log' | 'report'>('log');
  const [confirmClear, setConfirmClear] = useState(false);

  const admins = useMemo(() => {
    const map = new Map<string, { id: string; name: string; email: string }>();
    log.items.forEach((r) => map.set(r.adminId, { id: r.adminId, name: r.adminName, email: r.adminEmail }));
    return Array.from(map.values());
  }, [log.items]);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return log.items.filter(
      (r) =>
        (!q ||
          r.target.toLowerCase().includes(q) ||
          r.detail.toLowerCase().includes(q) ||
          r.adminName.toLowerCase().includes(q)) &&
        (!admin || r.adminId === admin) &&
        (!action || r.action === action) &&
        (!level || r.level === level),
    );
  }, [log.items, query, admin, action, level]);

  /** One row per admin: totals plus a per-action breakdown. */
  const report = useMemo(() => {
    return admins.map((a) => {
      const rows = log.items.filter((r) => r.adminId === a.id);
      const byAction = new Map<string, number>();
      rows.forEach((r) => byAction.set(r.action, (byAction.get(r.action) ?? 0) + 1));
      const last = rows[0]?.at ?? '—';
      const risky = rows.filter((r) => r.level !== 'info').length;
      return { ...a, total: rows.length, byAction: Array.from(byAction.entries()), last, risky };
    });
  }, [admins, log.items]);

  return (
    <>
      <div className="mb-4 mt-3 flex flex-wrap items-end justify-between gap-3 sm:mt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl">
            {t('aud.title')}
          </h1>
          <p className="mt-1 text-[12px] text-[var(--dim)] sm:text-[13px]">{t('aud.sub')}</p>
        </div>
        <button
          onClick={() => {
            download('audit-log.csv', toCsv(data));
            push(t('form.exported'), 'info');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-[0.98]"
        >
          <Download className="h-4 w-4" />
          {t('export')} CSV
        </button>
      </div>

      <div className="mb-4 flex gap-2">
        {(['log', 'report'] as const).map((x) => (
          <button
            key={x}
            onClick={() => setTab(x)}
            className={`rounded-xl px-3.5 py-2.5 text-[12px] font-bold transition-colors ${
              tab === x ? 'bg-[var(--brand)] text-white' : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--dim)]'
            }`}
          >
            {x === 'log' ? t('aud.log') : t('aud.report')}
          </button>
        ))}
        <button
          onClick={() => setConfirmClear(true)}
          className="ms-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t('aud.clear')}
        </button>
      </div>

      {tab === 'log' ? (
        <>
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

            <select value={admin} onChange={(e) => setAdmin(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
              <option value="">{t('aud.allAdmins')}</option>
              {admins.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>

            <select value={action} onChange={(e) => setAction(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
              <option value="">{t('aud.allActions')}</option>
              {ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            <select value={level} onChange={(e) => setLevel(e.target.value)} className={`${INPUT} flex-1 sm:flex-none sm:w-auto`}>
              <option value="">{t('aud.allLevels')}</option>
              <option value="info">{t('aud.info')}</option>
              <option value="warn">{t('aud.warn')}</option>
              <option value="danger">{t('aud.danger')}</option>
            </select>

            <span className="ms-auto text-[11px] text-[var(--dim)]">
              {data.length} {t('tbl.items')}
            </span>
          </div>

          {data.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--line)] py-16 text-center text-xs text-[var(--dim)]">
              {t('tbl.none')}
            </p>
          ) : (
            <ul className="space-y-2">
              {data.map((r) => {
                const Icon = levelIcon[r.level] ?? Shield;
                return (
                  <li key={r.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
                    <div className="flex items-start gap-3">
                      <span
                        style={{ background: avatarTint(r.adminName) }}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                      >
                        {initials(r.adminName)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-[12px] font-bold text-[var(--ink)]">{r.adminName}</span>
                          <span className="font-mono text-[10px] text-[var(--dim)]">{r.adminId}</span>
                          <Badge tone={levelTone[r.level]}>
                            <Icon className="h-3 w-3" />
                            {r.action}
                          </Badge>
                        </div>

                        <p className="mt-1 text-[12px] leading-relaxed text-[var(--ink)]">
                          <span className="text-[var(--dim)]">{t('aud.target')}: </span>
                          {r.target}
                          {r.targetId !== '—' && (
                            <span className="font-mono text-[10px] text-[var(--dim)]"> ({r.targetId})</span>
                          )}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{r.detail}</p>

                        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-[var(--dim)]">
                          <span>{r.at}</span>
                          <span>{r.adminEmail}</span>
                          <span>IP {r.ip}</span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : (
        <ul className="space-y-3">
          {report.map((a) => (
            <li key={a.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                <span
                  style={{ background: avatarTint(a.name) }}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white"
                >
                  {initials(a.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-[14px] font-bold text-[var(--ink)]">{a.name}</h3>
                    <span className="font-mono text-[10px] text-[var(--dim)]">{a.id}</span>
                    {a.risky > 0 && (
                      <Badge tone="warn">
                        {a.risky} {t('aud.sensitive')}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--dim)]">{a.email}</p>

                  <div className="mt-3 flex flex-wrap gap-3">
                    <div className="rounded-xl bg-[var(--chip)] px-3 py-2">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[var(--dim)]">
                        {t('aud.actions')}
                      </div>
                      <div className="font-mono text-[15px] font-bold text-[var(--ink)]">{a.total}</div>
                    </div>
                    <div className="rounded-xl bg-[var(--chip)] px-3 py-2">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[var(--dim)]">
                        {t('aud.lastActivity')}
                      </div>
                      <div className="font-mono text-[11px] font-bold text-[var(--ink)]">{a.last}</div>
                    </div>
                  </div>

                  {a.byAction.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {a.byAction.map(([act, n]) => (
                        <span
                          key={act}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--chip)] px-2.5 py-1 text-[10px] text-[var(--dim)]"
                        >
                          {act}
                          <strong className="font-mono text-[var(--ink)]">{n}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {confirmClear && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setConfirmClear(false)}
            aria-hidden="true"
          />
          <div className="anim-up relative w-full rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:max-w-sm sm:rounded-2xl">
            <h2 className="text-sm font-bold text-[var(--ink)]">{t('aud.clear')}</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--dim)]">{t('aud.clearBody')}</p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  log.setItems([]);
                  push(t('form.deleted'), 'bad');
                  setConfirmClear(false);
                }}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
              >
                {t('form.delete')}
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--dim)]"
              >
                {t('form.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
