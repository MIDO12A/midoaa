export interface Kpi {
  key: string;
  value: number;
  delta: number;
  format: 'number' | 'currency';
  tone: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
  icon: string;
}

export const kpis: Kpi[] = [
  { key: 'kpi.users', value: 48213, delta: 12.4, format: 'number', tone: 'indigo', icon: 'users' },
  { key: 'kpi.online', value: 3174, delta: 8.1, format: 'number', tone: 'emerald', icon: 'wifi' },
  { key: 'kpi.rooms', value: 286, delta: 4.7, format: 'number', tone: 'sky', icon: 'door' },
  { key: 'kpi.revenue', value: 128940, delta: 18.2, format: 'currency', tone: 'amber', icon: 'coin' },
];

export const kpisSecondary: Kpi[] = [
  { key: 'kpi.gifts', value: 912470, delta: 6.3, format: 'number', tone: 'violet', icon: 'gift' },
  { key: 'kpi.newUsers', value: 2415, delta: -2.4, format: 'number', tone: 'indigo', icon: 'userPlus' },
  { key: 'kpi.coins', value: 8642000, delta: 11.9, format: 'number', tone: 'amber', icon: 'coins' },
  { key: 'kpi.reports', value: 17, delta: -21.5, format: 'number', tone: 'rose', icon: 'flag' },
];

export interface DayPoint {
  label: string;
  users: number;
  revenue: number;
}

export const activity: DayPoint[] = [
  { label: '1', users: 12400, revenue: 6200 },
  { label: '2', users: 14100, revenue: 7100 },
  { label: '3', users: 13200, revenue: 6800 },
  { label: '4', users: 15800, revenue: 8400 },
  { label: '5', users: 17200, revenue: 9100 },
  { label: '6', users: 16400, revenue: 8700 },
  { label: '7', users: 18900, revenue: 10400 },
  { label: '8', users: 18100, revenue: 9900 },
  { label: '9', users: 20300, revenue: 11200 },
  { label: '10', users: 19600, revenue: 10800 },
  { label: '11', users: 21800, revenue: 12100 },
  { label: '12', users: 23100, revenue: 13400 },
  { label: '13', users: 22400, revenue: 12900 },
  { label: '14', users: 24600, revenue: 14200 },
];

export interface GiftStat {
  name: string;
  emoji: string;
  sent: number;
  price: number;
}

export const topGifts: GiftStat[] = [
  { name: 'Rose', emoji: '🌹', sent: 184320, price: 1 },
  { name: 'Crown', emoji: '👑', sent: 32140, price: 500 },
  { name: 'Heart', emoji: '💖', sent: 27980, price: 10 },
  { name: 'Rocket', emoji: '🚀', sent: 12470, price: 2000 },
  { name: 'Castle', emoji: '🏰', sent: 4210, price: 10000 },
];

export interface RoomStat {
  name: string;
  host: string;
  listeners: number;
  status: 'live' | 'closed';
}

export const topRooms: RoomStat[] = [
  { name: 'ليلة طربية', host: 'سارة', listeners: 842, status: 'live' },
  { name: 'Challenge Arena', host: 'Omar', listeners: 716, status: 'live' },
  { name: 'هدوء المساء', host: 'نور', listeners: 594, status: 'live' },
  { name: 'Karaoke Night', host: 'Layla', listeners: 488, status: 'live' },
  { name: 'غرفة الدعم', host: 'Hassan', listeners: 302, status: 'closed' },
];

export const deviceSplit = [
  { label: 'Android', value: 58, color: '#6366F1' },
  { label: 'iOS', value: 31, color: '#10B981' },
  { label: 'Web', value: 11, color: '#F59E0B' },
];

export interface UserRow {
  uid: string;
  name: string;
  email: string;
  level: number;
  country: string;
  coins: number;
  status: 'active' | 'banned' | 'pending' | 'inactive';
  joined: string;
  vip: boolean;
}

export const users: UserRow[] = [
  { uid: '10001', name: 'أحمد محمود', email: 'ahmed@example.com', level: 42, country: 'مصر', coins: 184200, status: 'active', joined: '2026-01-14', vip: true },
  { uid: '10002', name: 'Sara Ali', email: 'sara@example.com', level: 38, country: 'السعودية', coins: 92300, status: 'active', joined: '2026-02-02', vip: true },
  { uid: '10003', name: 'Omar Hassan', email: 'omar@example.com', level: 27, country: 'الإمارات', coins: 45800, status: 'pending', joined: '2026-02-19', vip: false },
  { uid: '10004', name: 'نور الدين', email: 'nour@example.com', level: 51, country: 'الأردن', coins: 301500, status: 'active', joined: '2025-11-08', vip: true },
  { uid: '10005', name: 'Layla Ibrahim', email: 'layla@example.com', level: 19, country: 'المغرب', coins: 12800, status: 'inactive', joined: '2026-03-01', vip: false },
  { uid: '10006', name: 'Hassan Mostafa', email: 'hassan@example.com', level: 33, country: 'الكويت', coins: 67400, status: 'banned', joined: '2025-12-22', vip: false },
  { uid: '10007', name: 'منة الله', email: 'menna@example.com', level: 45, country: 'مصر', coins: 210900, status: 'active', joined: '2026-01-30', vip: true },
  { uid: '10008', name: 'Yousef Karim', email: 'yousef@example.com', level: 22, country: 'قطر', coins: 33100, status: 'active', joined: '2026-02-11', vip: false },
  { uid: '10009', name: 'Rania Adel', email: 'rania@example.com', level: 30, country: 'لبنان', coins: 54800, status: 'pending', joined: '2026-03-04', vip: false },
  { uid: '10010', name: 'خالد سعيد', email: 'khaled@example.com', level: 36, country: 'العراق', coins: 88100, status: 'active', joined: '2026-01-05', vip: false },
  { uid: '10011', name: 'Mona Farouk', email: 'mona@example.com', level: 24, country: 'تونس', coins: 27600, status: 'active', joined: '2026-02-27', vip: false },
  { uid: '10012', name: 'Tarek Nabil', email: 'tarek@example.com', level: 48, country: 'مصر', coins: 265400, status: 'active', joined: '2025-10-19', vip: true },
];

export interface ActivityItem {
  id: number;
  kind: 'gift' | 'user' | 'room' | 'report';
  text: string;
  time: string;
}

export const recentActivity: ActivityItem[] = [
  { id: 1, kind: 'gift', text: 'أرسل أحمد محمود هدية «قلعة» إلى سارة', time: 'قبل دقيقتين' },
  { id: 2, kind: 'user', text: 'انضم مستخدم جديد: Khaled Saeed', time: 'قبل 6 دقائق' },
  { id: 3, kind: 'room', text: 'افتتحت غرفة جديدة «ليلة طربية» بـ 842 حاضراً', time: 'قبل 12 دقيقة' },
  { id: 4, kind: 'report', text: 'بلاغ جديد على المستخدم 10006', time: 'قبل 20 دقيقة' },
  { id: 5, kind: 'gift', text: 'أرسلت منة الله 50 وردة في غرفة الكاراوكي', time: 'قبل 34 دقيقة' },
  { id: 6, kind: 'user', text: 'تم ترقية Tarek Nabil إلى VIP', time: 'قبل ساعة' },
];
