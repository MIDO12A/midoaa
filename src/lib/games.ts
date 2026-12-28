export interface GameRow {
  id: string;
  name: string;
  provider: string;
  entryFee: number;
  players: number;
  durationMin: number;
  image: string;
  entry: string;
  active: boolean;
}

export interface EventRow {
  id: string;
  title: string;
  kind: string;
  reward: number;
  image: string;
  start: string;
  end: string;
  joined: number;
  active: boolean;
}

export interface PolicyRow {
  id: string;
  title: string;
  slug: string;
  body: string;
  required: boolean;
  active: boolean;
  updated: string;
}

export interface ModerationRow {
  id: string;
  kind: 'image' | 'name' | 'room' | 'bio';
  owner: string;
  ownerId: string;
  content: string;
  preview: string;
  reason: string;
  at: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const EVENT_KINDS = ['موسمي', 'أسبوعي', 'حملة', 'مسابقة'];

export const seedGames: GameRow[] = [
  { id: 'gm-1', name: 'Lucky Pool', provider: 'داخلي', entryFee: 500, players: 1240, durationMin: 5, image: '', entry: '/games/lucky', active: true },
  { id: 'gm-2', name: 'Spin Wheel', provider: 'داخلي', entryFee: 100, players: 3860, durationMin: 1, image: '', entry: '/games/spin', active: true },
  { id: 'gm-3', name: 'Room Battle', provider: 'داخلي', entryFee: 2000, players: 620, durationMin: 15, image: '', entry: '/games/battle', active: true },
  { id: 'gm-4', name: 'Ludo Party', provider: 'Zego', entryFee: 0, players: 2410, durationMin: 10, image: '', entry: '/games/ludo', active: false },
];

export const seedEvents: EventRow[] = [
  { id: 'ev-1', title: 'مهرجان الصوت الذهبي', kind: 'موسمي', reward: 250000, image: '', start: '2026-12-01', end: '2026-12-31', joined: 18420, active: true },
  { id: 'ev-2', title: 'تحدي نهاية الأسبوع', kind: 'أسبوعي', reward: 50000, image: '', start: '2026-12-26', end: '2026-12-28', joined: 6210, active: true },
  { id: 'ev-3', title: 'حملة شحن مضاعف', kind: 'حملة', reward: 0, image: '', start: '2026-11-15', end: '2026-11-30', joined: 33900, active: false },
];

export const seedPolicies: PolicyRow[] = [
  {
    id: 'po-1', title: 'شروط الاستخدام', slug: 'terms', required: true, active: true, updated: '2026-12-20',
    body: 'باستخدامك التطبيق فإنك توافق على شروط الاستخدام كاملة، وتتعهد بعدم استخدام الخدمة في أي غرض مخالف للقانون أو منافٍ للآداب العامة.',
  },
  {
    id: 'po-2', title: 'سياسة الخصوصية', slug: 'privacy', required: true, active: true, updated: '2026-12-20',
    body: 'نحتفظ ببياناتك الأساسية لتشغيل الحساب فقط، ولا نشاركها مع أي جهة خارجية دون إذنك، باستثناء ما يقتضيه القانون.',
  },
  {
    id: 'po-3', title: 'سياسة المحتوى', slug: 'content', required: true, active: true, updated: '2026-12-18',
    body: 'يُمنع نشر أي محتوى مسيء أو عنيف أو مخالف. للمشرفين الحق في حذف المحتوى وإيقاف الحساب عند المخالفة المتكررة.',
  },
  {
    id: 'po-4', title: 'سياسة الاسترجاع', slug: 'refund', required: false, active: false, updated: '2026-11-02',
    body: 'العملات المشحونة غير قابلة للاسترجاع بعد الاستخدام. يمكن طلب المراجعة خلال 48 ساعة من الشحن إن لم تُستخدم.',
  },
];

export const seedModeration: ModerationRow[] = [
  { id: 'md-1', kind: 'image', owner: 'Layla Ibrahim', ownerId: '10005', content: 'صورة الملف الشخصي', preview: '', reason: 'صورة غير واضحة تحتاج مراجعة', at: '2026-12-28 21:10', status: 'pending' },
  { id: 'md-2', kind: 'name', owner: 'Yousef Karim', ownerId: '10008', content: 'اسم مستخدم: Yousef.K', preview: '', reason: 'تشابه مع اسم مستخدم آخر', at: '2026-12-28 20:40', status: 'pending' },
  { id: 'md-3', kind: 'image', owner: 'خالد سعيد', ownerId: '10010', content: 'صورة الغرفة', preview: '', reason: 'محتوى قد يخالف سياسة المحتوى', at: '2026-12-28 19:55', status: 'pending' },
  { id: 'md-4', kind: 'bio', owner: 'Mona Farouk', ownerId: '10011', content: 'نبذة: أرحب بالجميع في غرفتي كل مساء', preview: '', reason: 'مراجعة أولية للحساب الجديد', at: '2026-12-28 18:30', status: 'pending' },
  { id: 'md-5', kind: 'room', owner: 'Tarek Nabil', ownerId: '10012', content: 'اسم الغرفة: غرفة الدعم الفني', preview: '', reason: 'مطابقة مع قواعد التسمية', at: '2026-12-27 22:05', status: 'approved' },
];
