export interface UploadTarget {
  id: string;
  name: string;
  bucket: string;
  maxMb: number;
  formats: string;
}

export interface BannerRow {
  id: string;
  title: string;
  placement: string;
  link: string;
  image: string;
  active: boolean;
  order: number;
  start: string;
  end: string;
}

export interface GiftArtRow {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  animation: string;
  active: boolean;
}

export interface AdminRow {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  active: boolean;
  lastActive: string;
}

export interface LevelRow {
  id: string;
  level: number;
  name: string;
  minCoins: number;
  icon: string;
  color: string;
}

export interface StoreRow {
  id: string;
  title: string;
  coins: number;
  price: number;
  bonus: number;
  popular: boolean;
}

export interface NotificationRow {
  id: string;
  title: string;
  body: string;
  audience: string;
  sent: string;
  status: string;
}

export interface GatewayRow {
  id: string;
  name: string;
  provider: string;
  key: string;
  secret: string;
  feePercent: number;
  feeFixed: number;
  currency: string;
  active: boolean;
}

export interface CarrierRow {
  id: string;
  name: string;
  phone: string;
  rate: string;
  etaDays: number;
  coverage: string;
  active: boolean;
}

export interface AppSettings {
  appName: string;
  tagline: string;
  supportEmail: string;
  website: string;
  currency: string;
  defaultLang: string;
  timezone: string;
  maintenance: boolean;
  maintenanceMsg: string;
  registrationOpen: boolean;
  guestMode: boolean;
  requireApproval: boolean;
  minAge: number;
  maxRoomsPerUser: number;
  dailyGiftLimit: number;
  commissionPercent: number;
  minWithdrawal: number;
  userWithdraw: boolean;
  withdrawFeePercent: number;
  payoutCycle: string;
}

export interface BrandingSettings {
  logo: string;
  logoDark: string;
  splash: string;
  favicon: string;
  appIcon: string;
  primaryColor: string;
  accentColor: string;
  radius: number;
  loginBg: string;
  emptyState: string;
}

export interface SocialSettings {
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  x: string;
  telegram: string;
}

export interface IntegrationSettings {
  supabaseUrl: string;
  supabaseKey: string;
  cloudName: string;
  zegoAppId: string;
  zegoKey: string;
  fcmKey: string;
  pushProvider: string;
  paymentKey: string;
  webhookUrl: string;
  shippingApi: string;
}

/** Coin economics — the numbers the admin screen edits and the calculator reads. */
export interface PricingSettings {
  coinPrice: number;
  sellPrice: number;
  usdRate: number;
  salaryRate: number;
  calcCoins: number;
}

export const seedBanners: BannerRow[] = [
  { id: 'bn-1', title: 'حفل نهاية الأسبوع', placement: 'الرئيسية', link: '/event/weekend', image: '', active: true, order: 1, start: '2026-06-01', end: '2026-06-30' },
  { id: 'bn-2', title: 'حملة كبار الشخصيات', placement: 'المتجر', link: '/vip', image: '', active: true, order: 2, start: '2026-06-05', end: '2026-07-05' },
  { id: 'bn-3', title: 'تحديث التطبيق 4.2', placement: 'شاشة الدخول', link: '/updates', image: '', active: false, order: 3, start: '', end: '' },
];

export const seedGiftArt: GiftArtRow[] = [
  { id: 'g-1', name: 'وردة', category: 'أساسية', price: 1, image: '', animation: 'none', active: true },
  { id: 'g-2', name: 'تاج', category: 'فاخرة', price: 500, image: '', animation: 'svga', active: true },
  { id: 'g-3', name: 'صاروخ', category: 'فاخرة', price: 2000, image: '', animation: 'vap', active: true },
  { id: 'g-4', name: 'قلعة', category: 'أسطورية', price: 10000, image: '', animation: 'svga', active: false },
];

export const seedAdmins: AdminRow[] = [
  { id: 'ad-1', name: 'Admin', email: 'admin@ahla.live', role: 'super', permissions: ['*'], active: true, lastActive: 'الآن' },
  { id: 'ad-2', name: 'منة الله', email: 'menna@ahla.live', role: 'moderator', permissions: ['users', 'rooms', 'reports'], active: true, lastActive: 'قبل ساعتين' },
  { id: 'ad-3', name: 'Omar Hassan', email: 'omar@ahla.live', role: 'moderator', permissions: ['rooms', 'gifts'], active: true, lastActive: 'أمس' },
  { id: 'ad-4', name: 'Rania Adel', email: 'rania@ahla.live', role: 'support', permissions: ['reports'], active: false, lastActive: 'قبل 3 أيام' },
];

export const seedLevels: LevelRow[] = [
  { id: 'lv-1', level: 1, name: 'مبتدئ', minCoins: 0, icon: '🌱', color: '#94a3b8' },
  { id: 'lv-2', level: 10, name: 'نشيط', minCoins: 5000, icon: '⚡', color: '#3b82f6' },
  { id: 'lv-3', level: 25, name: 'محترف', minCoins: 50000, icon: '🔥', color: '#f59e0b' },
  { id: 'lv-4', level: 50, name: 'أسطورة', minCoins: 500000, icon: '👑', color: '#8b5cf6' },
];

export const seedStore: StoreRow[] = [
  { id: 'st-1', title: 'حزمة صغيرة', coins: 1000, price: 0.99, bonus: 0, popular: false },
  { id: 'st-2', title: 'حزمة متوسطة', coins: 5500, price: 4.99, bonus: 500, popular: true },
  { id: 'st-3', title: 'حزمة كبيرة', coins: 12000, price: 9.99, bonus: 2000, popular: false },
  { id: 'st-4', title: 'حزمة ضخمة', coins: 65000, price: 49.99, bonus: 15000, popular: false },
];

export const seedNotifications: NotificationRow[] = [
  { id: 'nt-1', title: 'تحديث جديد متاح', body: 'حمّل الإصدار 4.2 للاستمتاع بالمزايا الجديدة', audience: 'الجميع', sent: '2026-06-20', status: 'sent' },
  { id: 'nt-2', title: 'عرض نهاية الأسبوع', body: 'ضاعف عملاتك حتى يوم الأحد', audience: 'المشترون', sent: '2026-06-18', status: 'sent' },
  { id: 'nt-3', title: 'صيانة مجدولة', body: 'سيتوقف التطبيق 30 دقيقة يوم الجمعة', audience: 'الجميع', sent: '', status: 'draft' },
];

export const seedUploadTargets: UploadTarget[] = [
  { id: 'up-1', name: 'صور الهدايا', bucket: 'gifts', maxMb: 5, formats: 'png, svga, vap' },
  { id: 'up-2', name: 'البنرات', bucket: 'banners', maxMb: 3, formats: 'jpg, png, webp' },
  { id: 'up-3', name: 'الصور الرمزية', bucket: 'avatars', maxMb: 2, formats: 'jpg, png' },
  { id: 'up-4', name: 'أصوات التطبيق', bucket: 'sounds', maxMb: 10, formats: 'mp3, wav' },
  { id: 'up-5', name: 'ملفات النسخ الاحتياطي', bucket: 'backups', maxMb: 200, formats: 'zip, sql, json' },
];

export const seedGateways: GatewayRow[] = [
  { id: 'gw-1', name: 'Stripe', provider: 'stripe', key: '', secret: '', feePercent: 2.9, feeFixed: 0.3, currency: 'USD', active: true },
  { id: 'gw-2', name: 'PayPal', provider: 'paypal', key: '', secret: '', feePercent: 3.5, feeFixed: 0.35, currency: 'USD', active: true },
  { id: 'gw-3', name: 'فوري', provider: 'fawry', key: '', secret: '', feePercent: 1.5, feeFixed: 0, currency: 'EGP', active: false },
  { id: 'gw-4', name: 'Google Play', provider: 'play', key: '', secret: '', feePercent: 15, feeFixed: 0, currency: 'USD', active: true },
];

export const seedCarriers: CarrierRow[] = [
  { id: 'cr-1', name: 'أرامكس', phone: '+20 100 000 0000', rate: '$4.50', etaDays: 3, coverage: 'كل المحافظات', active: true },
  { id: 'cr-2', name: 'بوسطة', phone: '+20 100 000 0001', rate: '$2.90', etaDays: 5, coverage: 'المدن الرئيسية', active: true },
  { id: 'cr-3', name: 'DHL', phone: '+20 100 000 0002', rate: '$12.00', etaDays: 2, coverage: 'دولي', active: false },
];

export const defaultAppSettings: AppSettings = {
  appName: 'Ahla Live',
  tagline: 'تطبيق الدردشة الصوتية',
  supportEmail: 'support@ahla.live',
  website: 'https://ahla.live',
  currency: 'USD',
  defaultLang: 'ar',
  timezone: 'Africa/Cairo',
  maintenance: false,
  maintenanceMsg: 'نعمل على تحسين الخدمة، نعود قريباً.',
  registrationOpen: true,
  guestMode: false,
  requireApproval: false,
  minAge: 18,
  maxRoomsPerUser: 3,
  dailyGiftLimit: 100000,
  commissionPercent: 20,
  minWithdrawal: 50,
  userWithdraw: true,
  withdrawFeePercent: 2,
  payoutCycle: 'أسبوعي',
};

export const defaultBranding: BrandingSettings = {
  logo: '',
  logoDark: '',
  splash: '',
  favicon: '',
  appIcon: '',
  primaryColor: '#6366f1',
  accentColor: '#f59e0b',
  radius: 16,
  loginBg: '',
  emptyState: '',
};

export const defaultSocial: SocialSettings = {
  facebook: 'https://facebook.com/ahlalive',
  instagram: '',
  tiktok: '',
  youtube: '',
  x: '',
  telegram: '',
};

export const defaultIntegration: IntegrationSettings = {
  supabaseUrl: '',
  supabaseKey: '',
  cloudName: '',
  zegoAppId: '',
  zegoKey: '',
  fcmKey: '',
  pushProvider: 'FCM',
  paymentKey: '',
  webhookUrl: '',
  shippingApi: '',
};

export const defaultPricing: PricingSettings = {
  coinPrice: 0.001,
  sellPrice: 0.0015,
  usdRate: 48.5,
  salaryRate: 30,
  calcCoins: 10000,
};

export const ROLES = ['super', 'moderator', 'support', 'viewer'];

export const PERMISSIONS = [
  { id: 'users', label: 'المستخدمون' },
  { id: 'rooms', label: 'الغرف' },
  { id: 'gifts', label: 'الهدايا' },
  { id: 'revenue', label: 'الإيرادات' },
  { id: 'content', label: 'المحتوى' },
  { id: 'settings', label: 'الإعدادات' },
  { id: 'admins', label: 'المشرفون' },
];

export const USE_KEYS = {
  app: 'settings:app',
  branding: 'settings:branding',
  social: 'settings:social',
  integration: 'settings:integration',
  pricing: 'settings:pricing',
  banners: 'data:banners',
  giftArt: 'data:giftArt',
  admins: 'data:admins',
  levels: 'data:levels',
  store: 'data:store',
  notifications: 'data:notifications',
  uploadTargets: 'data:uploadTargets',
  gateways: 'data:gateways',
  carriers: 'data:carriers',
  media: 'data:media',
  audit: 'data:audit',
} as const;
