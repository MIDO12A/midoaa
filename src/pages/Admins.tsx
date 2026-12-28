import { useI18n } from '../lib/i18n-context';
import { PageHead, Badge } from '../components/ui';
import DataTable, { type Column } from '../components/DataTable';

interface AdminRow extends Record<string, unknown> {
  name: string;
  email: string;
  role: string;
  lastActive: string;
  active: boolean;
}

const admins: AdminRow[] = [
  { name: 'Admin', email: 'admin@ahla.live', role: 'super', lastActive: 'now', active: true },
  { name: 'منة الله', email: 'menna@ahla.live', role: 'moderator', lastActive: '2h ago', active: true },
  { name: 'Omar H.', email: 'omar@ahla.live', role: 'moderator', lastActive: 'yesterday', active: true },
  { name: 'Rania A.', email: 'rania@ahla.live', role: 'support', lastActive: '3d ago', active: false },
];

export default function Admins() {
  const { t } = useI18n();

  const columns: Column<AdminRow>[] = [
    {
      key: 'name',
      label: t('tbl.user'),
      sortable: true,
      render: (a) => (
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-indigo-500/70 to-violet-500/70 text-[10px] font-bold text-white">
            {a.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold">{a.name}</div>
            <div className="truncate text-[10px] text-[var(--dim)]">{a.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (a) => (
        <Badge tone={a.role === 'super' ? 'brand' : a.role === 'moderator' ? 'good' : 'neutral'}>
          {a.role}
        </Badge>
      ),
    },
    { key: 'lastActive', label: 'Last active', sortable: true },
    {
      key: 'active',
      label: t('tbl.status'),
      render: (a) => (
        <Badge tone={a.active ? 'good' : 'neutral'}>
          {a.active ? t('status.active') : t('status.inactive')}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHead title={t('page.admins.title')} sub={t('page.admins.sub')} />
      <DataTable
        columns={columns}
        data={admins}
        searchKeys={['name', 'email']}
        onEdit={() => {}}
        pageSize={8}
      />
    </>
  );
}
