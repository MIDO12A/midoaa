export interface AgentRow {
  id: string;
  name: string;
  userId: string;
  phone: string;
  country: string;
  /** Share of agency revenue this agent keeps. */
  sharePercent: number;
  balance: number;
  active: boolean;
  joined: string;
}

export interface TransferRow {
  id: string;
  agencyId: string;
  type: 'admin-to-agency' | 'agency-to-user' | 'user-to-agency';
  from: string;
  to: string;
  coins: number;
  note: string;
  at: string;
}

export interface PayoutRow {
  id: string;
  agencyId: string;
  amount: number;
  feePercent: number;
  net: number;
  method: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  requestedBy: string;
  at: string;
}

export interface AgencyRow {
  id: string;
  name: string;
  owner: string;
  ownerId: string;
  code: string;
  logo: string;
  country: string;
  commissionPercent: number;
  /** Top-up credit the agency has bought from the platform. */
  balance: number;
  revenue: number;
  active: boolean;
  createdAt: string;
  agents: AgentRow[];
  transfers: TransferRow[];
  payouts: PayoutRow[];
}

export const PAYOUT_STATUSES = ['pending', 'approved', 'rejected', 'paid'] as const;
export const PAYOUT_METHODS = ['تحويل بنكي', 'فودافون كاش', 'PayPal', 'USDT'];

export const seedAgencies: AgencyRow[] = [
  {
    id: 'ag-1', name: 'وكالة النخبة', owner: 'منة الله', ownerId: '10007', code: 'ELT-9001',
    logo: '', country: 'مصر', commissionPercent: 20, balance: 480000, revenue: 1240500,
    active: true, createdAt: '2025-11-02',
    agents: [
      { id: 'agt-1', name: 'أحمد محمود', userId: '10001', phone: '+20 100 111 1111', country: 'مصر', sharePercent: 35, balance: 92000, active: true, joined: '2025-11-10' },
      { id: 'agt-2', name: 'Sara Ali', userId: '10002', phone: '+20 100 222 2222', country: 'مصر', sharePercent: 30, balance: 64500, active: true, joined: '2025-12-01' },
      { id: 'agt-3', name: 'Omar Hassan', userId: '10003', phone: '+971 50 333 3333', country: 'الإمارات', sharePercent: 25, balance: 21800, active: false, joined: '2026-01-18' },
    ],
    transfers: [
      { id: 'tr-1', agencyId: 'ag-1', type: 'admin-to-agency', from: 'الإدارة', to: 'وكالة النخبة', coins: 500000, note: 'شحن رصيد شهري', at: '2026-12-01 10:00' },
      { id: 'tr-2', agencyId: 'ag-1', type: 'agency-to-user', from: 'وكالة النخبة', to: 'أحمد محمود', coins: 120000, note: 'سلفة عملات', at: '2026-12-05 14:22' },
      { id: 'tr-3', agencyId: 'ag-1', type: 'user-to-agency', from: 'Sara Ali', to: 'وكالة النخبة', coins: 48000, note: 'تسوية أرباح', at: '2026-12-12 19:40' },
      { id: 'tr-4', agencyId: 'ag-1', type: 'admin-to-agency', from: 'الإدارة', to: 'وكالة النخبة', coins: 250000, note: 'دفعة إضافية', at: '2026-12-20 09:15' },
    ],
    payouts: [
      { id: 'po-1', agencyId: 'ag-1', amount: 1200, feePercent: 2, net: 1176, method: 'تحويل بنكي', status: 'paid', requestedBy: 'منة الله', at: '2026-12-10 12:00' },
      { id: 'po-2', agencyId: 'ag-1', amount: 800, feePercent: 2, net: 784, method: 'فودافون كاش', status: 'pending', requestedBy: 'منة الله', at: '2026-12-26 16:30' },
    ],
  },
  {
    id: 'ag-2', name: 'نجوم الصوت', owner: 'نور الدين', ownerId: '10004', code: 'STR-9002',
    logo: '', country: 'الأردن', commissionPercent: 18, balance: 132500, revenue: 486300,
    active: true, createdAt: '2026-02-14',
    agents: [
      { id: 'agt-4', name: 'نور الدين', userId: '10004', phone: '+962 79 444 4444', country: 'الأردن', sharePercent: 40, balance: 38000, active: true, joined: '2026-02-14' },
      { id: 'agt-5', name: 'Layla Ibrahim', userId: '10005', phone: '+212 60 555 5555', country: 'المغرب', sharePercent: 22, balance: 15800, active: true, joined: '2026-03-02' },
    ],
    transfers: [
      { id: 'tr-5', agencyId: 'ag-2', type: 'admin-to-agency', from: 'الإدارة', to: 'نجوم الصوت', coins: 150000, note: 'رصيد افتتاحي', at: '2026-02-14 11:00' },
      { id: 'tr-6', agencyId: 'ag-2', type: 'agency-to-user', from: 'نجوم الصوت', to: 'Layla Ibrahim', coins: 30000, note: 'مكافأة أداء', at: '2026-11-28 21:05' },
    ],
    payouts: [
      { id: 'po-3', agencyId: 'ag-2', amount: 430, feePercent: 2, net: 421.4, method: 'USDT', status: 'approved', requestedBy: 'نور الدين', at: '2026-12-22 08:45' },
    ],
  },
  {
    id: 'ag-3', name: 'صوت الخليج', owner: 'خالد سعيد', ownerId: '10010', code: 'GLF-9003',
    logo: '', country: 'العراق', commissionPercent: 22, balance: 0, revenue: 0,
    active: false, createdAt: '2026-06-30',
    agents: [],
    transfers: [],
    payouts: [],
  },
];
