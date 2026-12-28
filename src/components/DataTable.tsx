import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Search, X, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '../lib/i18n-context';
import { Empty } from './ui';

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
  hideOnMobile?: boolean;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  searchKeys?: (keyof T)[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  titleKey?: keyof T;
  pageSize?: number;
  toolbar?: ReactNode;
  filters?: { label: string; options: string[]; value: string; onChange: (v: string) => void }[];
}

const FIELD =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3.5 py-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--brand)] focus:outline-none';

export default function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  searchKeys,
  onEdit,
  onDelete,
  titleKey,
  pageSize = 10,
  toolbar,
  filters,
}: Props<T>) {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [asc, setAsc] = useState(true);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !searchKeys) return data;
    return data.filter((row) => searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(q)));
  }, [data, search, searchKeys]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null || bv == null) return 0;
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv), undefined, { numeric: true });
      return asc ? cmp : -cmp;
    });
  }, [filtered, sortKey, asc]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) setAsc((a) => !a);
    else {
      setSortKey(key);
      setAsc(true);
    }
  };

  const cardTitleKey = (titleKey ?? columns[0]?.key) as string;
  const titleCol = columns.find((c) => c.key === cardTitleKey);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      {/* toolbar — stacks on phones */}
      <div className="flex flex-col gap-3 border-b border-[var(--line)] p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          {searchKeys && searchKeys.length > 0 && (
            <div className="relative min-w-0 flex-1 basis-full sm:basis-auto sm:max-w-xs">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dim)]" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t('tbl.searchPh')}
                aria-label={t('tbl.searchPh')}
                className={`${FIELD} ps-9 pe-8`}
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label={t('close')}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--dim)] hover:text-[var(--ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
          {toolbar}
          <span className="ms-auto shrink-0 text-[11px] text-[var(--dim)]">
            {sorted.length.toLocaleString()} {t('tbl.items')}
          </span>
        </div>

        {filters && filters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="hidden h-3.5 w-3.5 shrink-0 text-[var(--dim)] sm:block" />
            {filters.map((f) => (
              <select
                key={f.label}
                value={f.value}
                onChange={(e) => {
                  f.onChange(e.target.value);
                  setPage(1);
                }}
                aria-label={f.label}
                className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--chip)] px-2.5 py-2 text-[11px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none sm:flex-none"
              >
                <option value="">
                  {f.label}: {t('filter.all')}
                </option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ))}
          </div>
        )}
      </div>

      {/* desktop table (md and up) */}
      <div className="hidden md:block">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[var(--line)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  onClick={() => col.sortable && toggleSort(col.key)}
                  aria-sort={sortKey === col.key ? (asc ? 'ascending' : 'descending') : 'none'}
                  className={`px-4 py-3 text-start text-[10px] font-bold uppercase tracking-wider text-[var(--dim)] ${
                    col.sortable ? 'cursor-pointer select-none hover:text-[var(--ink)]' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      <ChevronDown className={`h-3 w-3 ${asc ? '' : 'rotate-180'}`} />
                    )}
                  </span>
                </th>
              ))}
              {(onEdit || onDelete) && (
                <th scope="col" className="px-4 py-3 text-end text-[10px] font-bold uppercase tracking-wider text-[var(--dim)]">
                  {t('tbl.actions')}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1}>
                  <Empty text={t('tbl.none')} />
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-[var(--line)] transition-colors last:border-0 hover:bg-[var(--chip)]"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-[var(--ink)]">
                      {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                    </td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex items-center gap-3">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(row)}
                            className="text-[11px] font-semibold text-[var(--brand)] hover:underline"
                          >
                            {t('tbl.edit')}
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(row)}
                            className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                          >
                            {t('tbl.delete')}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* phone cards (below md) */}
      <div className="divide-y divide-[var(--line)] md:hidden">
        {rows.length === 0 ? (
          <Empty text={t('tbl.none')} />
        ) : (
          rows.map((row, i) => (
            <div key={i} className="p-3.5">
              <div className="mb-2.5 text-sm font-bold text-[var(--ink)]">
                {titleCol?.render ? titleCol.render(row) : String(row[cardTitleKey] ?? '—')}
              </div>
              <dl className="space-y-2">
                {columns
                  .filter((c) => c.key !== cardTitleKey && !c.hideOnMobile)
                  .map((col) => (
                    <div key={col.key} className="flex items-center justify-between gap-3 text-xs">
                      <dt className="shrink-0 text-[var(--dim)]">{col.label}</dt>
                      <dd className="min-w-0 truncate text-end font-medium text-[var(--ink)]">
                        {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                      </dd>
                    </div>
                  ))}
              </dl>
              {(onEdit || onDelete) && (
                <div className="mt-3 flex gap-2">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(row)}
                      className="min-h-10 flex-1 rounded-xl border border-[var(--line)] text-[12px] font-semibold text-[var(--brand)] active:bg-[var(--chip)]"
                    >
                      {t('tbl.edit')}
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(row)}
                      className="min-h-10 flex-1 rounded-xl border border-rose-500/30 text-[12px] font-semibold text-rose-600 active:bg-rose-500/10 dark:text-rose-400"
                    >
                      {t('tbl.delete')}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] p-3 text-xs text-[var(--dim)]">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage(safePage - 1)}
            className="min-h-9 rounded-lg px-3 transition-colors hover:bg-[var(--chip)] active:bg-[var(--chip)] disabled:opacity-30"
          >
            {t('tbl.prev')}
          </button>
          <span className="font-mono text-[11px]">
            {safePage} / {totalPages}
          </span>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage(safePage + 1)}
            className="min-h-9 rounded-lg px-3 transition-colors hover:bg-[var(--chip)] active:bg-[var(--chip)] disabled:opacity-30"
          >
            {t('tbl.next')}
          </button>
        </div>
      )}
    </div>
  );
}
