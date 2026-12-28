import { useState } from 'react';
import { useI18n } from '../lib/i18n-context';
import { PageHead, Badge } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import { users as allUsers, type UserRow } from '../lib/data';
import { formatNumber } from '../lib/format';

export default function Users() {
  const { t, lang } = useI18n();
  const [status, setStatus] = useState('');
  const [country, setCountry] = useState('');

  const data = allUsers.filter(
    (u) => (!status || u.status === status) && (!country || u.country === country),
  );

  const statusTone: Record<string, 'good' | 'warn' | 'bad' | 'neutral'> = {
    active: 'good',
    pending: 'warn',
    banned: 'bad',
    inactive: 'neutral',
  };

  const columns: Column<UserRow>[] = [
    {
      key: 'name',
      label: t('tbl.user'),
      sortable: true,
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-indigo-500/70 to-violet-500/70 text-[10px] font-bold text-white">
            {u.name.trim().charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate font-semibold">
              {u.name}
              {u.vip && <Badge tone="brand">{t('status.vip')}</Badge>}
            </div>
            <div className="truncate text-[10px] text-[var(--dim)]">{u.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'uid', label: t('tbl.id'), sortable: true, render: (u) => <span className="font-mono text-[11px] text-[var(--dim)]">{u.uid}</span> },
    { key: 'level', label: t('tbl.level'), sortable: true },
    { key: 'country', label: t('tbl.country'), sortable: true },
    {
      key: 'coins',
      label: t('tbl.coins'),
      sortable: true,
      render: (u) => <span className="font-mono">{formatNumber(u.coins, lang)}</span>,
    },
    {
      key: 'status',
      label: t('tbl.status'),
      sortable: true,
      render: (u) => <Badge tone={statusTone[u.status]}>{t(`status.${u.status}` as 'status.active')}</Badge>,
    },
    { key: 'joined', label: t('tbl.joined'), sortable: true, hideOnMobile: true, render: (u) => <span className="font-mono text-[11px] text-[var(--dim)]">{u.joined}</span> },
  ];

  const countries = Array.from(new Set(allUsers.map((u) => u.country)));

  return (
    <>
      <PageHead title={t('page.users.title')} sub={t('page.users.sub')} />

      <DataTable
        columns={columns}
        data={data as unknown as Record<string, unknown>[]}
        searchKeys={['name', 'email', 'uid', 'country']}
        titleKey={'name' as keyof Record<string, unknown>}
        onEdit={() => {}}
        onDelete={() => {}}
        filters={[
          { label: t('filter.status'), options: ['active', 'pending', 'banned', 'inactive'], value: status, onChange: setStatus },
          { label: t('filter.country'), options: countries, value: country, onChange: setCountry },
        ]}
      />
    </>
  );
}
