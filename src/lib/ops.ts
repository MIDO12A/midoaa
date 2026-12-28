/*
 * Demo data mirroring the real Ahla Live admin dashboard's areas of concern:
 * management disbursement, WebView events, game win banners, third-party game
 * links and live app screens. Every value here is sample data only.
 */

export interface PayMethod {
  id: string;
  key: string;
  label: string;
  hint: string;
  active: boolean;
}

export interface WithdrawalRow {
  id: string;
  applicant: string;
  applicantId: string;
  role: string;
  method: string;
  account: string;
  diamonds: number;
  amount: number;
  adminPhone: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  at: string;
}

export interface DisbursementConfig {
  adminPhone: string;
  minDiamonds: number;
  feePercent: number;
  note: string;
}

export const seedMethods: PayMethod[] = [
  { id: 'pm-1', key: 'vodafone_cash', label: 'فودافون كاش', hint: 'رقم محفظة من 11 رقماً', active: true },
  { id: 'pm-2', key: 'instapay', label: 'إنستاباي', hint: 'عنوان الدفع أو رقم الهاتف', active: true },
  { id: 'pm-3', key: 'bank_transfer', label: 'تحويل بنكي', hint: 'اسم البنك ورقم الحساب', active: true },
  { id: 'pm-4', key: 'usdt_trc20', label: 'USDT TRC20', hint: 'عنوان المحفظة', active: false },
  { id: 'pm-5', key: 'wise', label: 'Wise', hint: 'بريد الحساب', active: false },
  { id: 'pm-6', key: 'cash', label: 'نقداً', hint: 'يتم التسليم يدوياً', active: false },
];

export const defaultDisbursement: DisbursementConfig = {
  adminPhone: '+20 100 555 0199',
  minDiamonds: 5000,
  feePercent: 2,
  note: 'تتم المراجعة خلال 24 ساعة من تقديم الطلب.',
};

export const seedWithdrawals: WithdrawalRow[] = [
  { id: 'wd-1', applicant: 'سارة', applicantId: '10002', role: 'مضيفة', method: 'فودافون كاش', account: '0100 111 2222', diamonds: 42000, amount: 420, adminPhone: '+20 100 555 0199', status: 'pending', at: '2026-12-28 21:05' },
  { id: 'wd-2', applicant: 'منة الله', applicantId: '10007', role: 'وكيلة', method: 'تحويل بنكي', account: 'CIB ****4471', diamonds: 86000, amount: 860, adminPhone: '+20 100 555 0199', status: 'pending', at: '2026-12-28 19:40' },
  { id: 'wd-3', applicant: 'نور الدين', applicantId: '10004', role: 'مضيف', method: 'إنستاباي', account: 'nour@instapay', diamonds: 31000, amount: 310, adminPhone: '+20 100 555 0199', status: 'approved', at: '2026-12-27 16:22' },
  { id: 'wd-4', applicant: 'Omar Hassan', applicantId: '10003', role: 'مضيف', method: 'USDT TRC20', account: 'TX9k...4dQ2', diamonds: 12000, amount: 120, adminPhone: '+20 100 555 0199', status: 'paid', at: '2026-12-26 11:15' },
  { id: 'wd-5', applicant: 'Layla Ibrahim', applicantId: '10005', role: 'مضيفة', method: 'فودافون كاش', account: '0100 999 8888', diamonds: 8000, amount: 80, adminPhone: '', status: 'rejected', at: '2026-12-25 20:31' },
];

/* ---------- WebView events ---------- */

export interface EventGame {
  id: string;
  name: string;
  provider: string;
  joined: boolean;
}

export interface WebEvent {
  id: string;
  title: string;
  url: string;
  spins: number;
  dailyReward: number;
  topReward: number;
  games: EventGame[];
  published: boolean;
  linkHealth: 'ok' | 'slow' | 'broken';
  players: number;
  at: string;
}

export const seedWebEvents: WebEvent[] = [
  {
    id: 'we-1', title: 'مهرجان الصوت الذهبي', url: 'https://game-king-event.vercel.app/?e=gold',
    spins: 5, dailyReward: 2000, topReward: 250000, published: true, linkHealth: 'ok', players: 18420,
    at: '2026-12-01 10:00',
    games: [
      { id: 'g-1', name: 'Lucky Pool', provider: 'داخلي', joined: true },
      { id: 'g-2', name: 'Spin Wheel', provider: 'داخلي', joined: true },
      { id: 'g-4', name: 'Ludo Party', provider: 'Zego', joined: false },
    ],
  },
  {
    id: 'we-2', title: 'تحدي نهاية الأسبوع', url: 'https://game-king-event.vercel.app/?e=weekend',
    spins: 3, dailyReward: 1000, topReward: 50000, published: true, linkHealth: 'slow', players: 6210,
    at: '2026-12-26 09:30',
    games: [
      { id: 'g-3', name: 'Room Battle', provider: 'داخلي', joined: true },
    ],
  },
  {
    id: 'we-3', title: 'حملة شحن مضاعف', url: 'https://game-king-event.vercel.app/?e=double',
    spins: 0, dailyReward: 0, topReward: 0, published: false, linkHealth: 'broken', players: 33900,
    at: '2026-11-15 12:00',
    games: [],
  },
];

export interface RankRow {
  rank: number;
  name: string;
  uid: string;
  coins: number;
}

export const seedRanks: RankRow[] = [
  { rank: 1, name: 'أحمد محمود', uid: '10001', coins: 482000 },
  { rank: 2, name: 'Tarek Nabil', uid: '10012', coins: 371500 },
  { rank: 3, name: 'نور الدين', uid: '10004', coins: 264800 },
  { rank: 4, name: 'منة الله', uid: '10007', coins: 198200 },
  { rank: 5, name: 'خالد سعيد', uid: '10010', coins: 143600 },
];

/* ---------- Game win banners ---------- */

export interface WinBannerRow {
  id: string;
  title: string;
  file: string;
  format: 'svga' | 'vap' | 'mp4' | 'image';
  minCoins: number;
  durationSec: number;
  winnerKey: string;
  coinsKey: string;
  gameKey: string;
  active: boolean;
  shown: number;
}

export const seedWinBanners: WinBannerRow[] = [
  { id: 'wb-1', title: 'لافتة الفوز الكبرى', file: '', format: 'svga', minCoins: 30000, durationSec: 6, winnerKey: 'winner_photo', coinsKey: 'won_coins', gameKey: 'game_image', active: true, shown: 1284 },
  { id: 'wb-2', title: 'لافتة الجاكبوت', file: '', format: 'vap', minCoins: 100000, durationSec: 8, winnerKey: 'winner_photo', coinsKey: 'won_coins', gameKey: 'game_image', active: true, shown: 96 },
  { id: 'wb-3', title: 'لافتة الألعاب الصغيرة', file: '', format: 'image', minCoins: 5000, durationSec: 4, winnerKey: 'winner_photo', coinsKey: 'won_coins', gameKey: 'game_image', active: false, shown: 4210 },
];

/* ---------- Third-party game links ---------- */

export interface GameLinkRow {
  id: string;
  name: string;
  provider: string;
  baseUrl: string;
  apiKey: string;
  rtpPercent: number;
  currency: string;
  synced: boolean;
  lastSync: string;
  active: boolean;
}

export const seedGameLinks: GameLinkRow[] = [
  { id: 'gl-1', name: 'Alfa Nexso', provider: 'alfanexso.tech', baseUrl: 'https://ahla-live-api.vercel.app/api/v1/games', apiKey: '', rtpPercent: 94.5, currency: 'USD', synced: true, lastSync: '2026-12-28 20:10', active: true },
  { id: 'gl-2', name: 'Zego Games', provider: 'zego', baseUrl: 'https://ahla-live-api.vercel.app/api/v1/zego', apiKey: '', rtpPercent: 92, currency: 'USD', synced: true, lastSync: '2026-12-28 18:00', active: true },
  { id: 'gl-3', name: 'Ludo Provider', provider: 'internal', baseUrl: '', apiKey: '', rtpPercent: 90, currency: 'USD', synced: false, lastSync: '—', active: false },
];

/* ---------- Live app screens ---------- */

export interface ScreenPart {
  id: string;
  key: string;
  label: string;
  image: string;
  dx: number;
  dy: number;
  scale: number;
  conflict: string;
}

export const seedScreens: ScreenPart[] = [
  { id: 'sc-1', key: 'discover_top', label: 'أعلى شاشة الاستكشاف', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-2', key: 'bottom_nav', label: 'شريط التنقل السفلي', image: '', dx: 0, dy: -4, scale: 1, conflict: '' },
  { id: 'sc-3', key: 'room_seat', label: 'مقعد الغرفة', image: '', dx: 2, dy: 0, scale: 1.1, conflict: '' },
  { id: 'sc-4', key: 'giftPanel', label: 'لوحة الهدايا', image: '', dx: 0, dy: 0, scale: 0.95, conflict: 'screenVisuals.old_gift_panel' },
  { id: 'sc-5', key: 'signin', label: 'شاشة الدخول اليومي', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-6', key: 'app_update', label: 'نافذة التحديث', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-7', key: 'mall', label: 'المتجر', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-8', key: 'backpack', label: 'الحقيبة', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-9', key: 'discover', label: 'الاستكشاف', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-10', key: 'mine', label: 'حسابي', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
  { id: 'sc-11', key: 'room', label: 'الغرفة', image: '', dx: 0, dy: 0, scale: 1, conflict: '' },
];
