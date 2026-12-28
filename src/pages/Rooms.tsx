import { useI18n } from '../lib/i18n-context';
import { PageHead, Badge } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';
import { topRooms, type RoomStat } from '../lib/data';

export default function Rooms() {
  const { t } = useI18n();

  const columns: Column<RoomStat>[] = [
    {
      key: 'name',
      label: t('tbl.room'),
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              r.status === 'live' ? 'anim-dot bg-emerald-400' : 'bg-[var(--dim)]'
            }`}
          />
          <span className="truncate font-semibold">{r.name}</span>
        </div>
      ),
    },
    { key: 'host', label: t('tbl.host'), sortable: true },
    {
      key: 'listeners',
      label: t('tbl.listeners'),
      sortable: true,
      render: (r) => <span className="font-mono">{r.listeners.toLocaleString()}</span>,
    },
    {
      key: 'status',
      label: t('tbl.status'),
      sortable: true,
      render: (r) => (
        <Badge tone={r.status === 'live' ? 'good' : 'neutral'}>
          {r.status === 'live' ? 'LIVE' : t('status.inactive')}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHead
        title={t('page.rooms.title')}
        sub={t('page.rooms.sub')}
        right={
          <Badge tone="good">
            <span className="anim-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {topRooms.filter((r) => r.status === 'live').length} live
          </Badge>
        }
      />
      <DataTable
        columns={columns}
        data={topRooms as unknown as Record<string, unknown>[]}
        searchKeys={['name', 'host']}
        onEdit={() => {}}
        pageSize={8}
      />
    </>
  );
}
