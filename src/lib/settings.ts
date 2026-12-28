import { usePersisted } from './store';
import { newId } from './store';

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
  paymentKey: string;
  webhookUrl: string;
}

export const seedBanners: BannerRow[] = [
  { id: newId(), title: 'حفل نهاية الأسبوع', placement: 'الرئيسية', link: '/event/weekend', image: '', active: true, order: 1, start: '2026-06-01', end: '2026-06-30' },
  { id: newId(), title: 'حملة كبار الشخصيات', placement: 'المتجر', link: '/vip', image: '', active: true, order: 2, start: '2026-06-05', end: '2026-07-05' },
  { id: newId(), title: 'تحديث التطبيق 4.2', placement: 'شاشة الدخول', link: '/updates', image: '', active: false, order: 3, start: '', end: '' },
];

export const seedGiftArt: GiftArtRow[] = [
  { id: newId(), name: 'وردة', category: 'أساسية', price: 1, image: '', animation: 'none', active: true },
  { id: newId(), name: 'تاج', category: 'فاخرة', price: 500, image: '', animation: 'svga', active: true },
  { id: newId(), name: 'صاروخ', category: 'فاخرة', price: 2000, image: '', animation: 'vap', active: true },
  { id: newId(), name: 'قلعة', category: 'أسطورية', price: 10000, image: '', animation: 'svga', active: false },
];

export const seedAdmins: AdminRow[] = [
  { id: newId(), name: 'Admin', email: 'admin@ahla.live', role: 'super', permissions: ['*'], active: true, lastActive: 'الآن' },
  { id: newId(), name: 'منة الله', email: 'menna@ahla.live', role: 'moderator', permissions: ['users', 'rooms', 'reports'], active: true, lastActive: 'قبل ساعتين' },
  { id: newId(), name: 'Omar Hassan', email: 'omar@ahla.live', role: 'moderator', permissions: ['rooms', 'gifts'], active: true, lastActive: 'أمس' },
  { id: newId(), name: 'Rania Adel', email: 'rania@ahla.live', role: 'support', permissions: ['reports'], active: false, lastActive: 'قبل 3 أيام' },
];

export const seedLevels: LevelRow[] = [
  { id: newId(), level: 1, name: 'مبتدئ', minCoins: 0, icon: '🌱', color: '#94a3b8' },
  { id: newId(), level: 10, name: 'نشيط', minCoins: 5000, icon: '⚡', color: '#3b82f6' },
  { id: newId(), level: 25, name: 'محترف', minCoins: 50000, icon: '🔥', color: '#f59e0b' },
  { id: newId(), level: 50, name: 'أسطورة', minCoins: 500000, icon: '👑', color: '#8b5cf6' },
];

export const seedStore: StoreRow[] = [
  { id: newId(), title: 'حزمة صغيرة', coins: 1000, price: 0.99, bonus: 0, popular: false },
  { id: newId(), title: 'حزمة متوسطة', coins: 5500, price: 4.99, bonus: 500, popular: true },
  { id: newId(), title: 'حزمة كبيرة', coins: 12000, price: 9.99, bonus: 2000, popular: false },
  { id: newId(), title: 'حزمة ضخمة', coins: 65000, price: 49.99, bonus: 15000, popular: false },
];

export const seedNotifications: NotificationRow[] = [
  { id: newId(), title: 'تحديث جديد متاح', body: 'حمّل الإصدار 4.2 للاستمتاع بالمزايا الجديدة', audience: 'الجميع', sent: '2026-06-20', status: 'sent' },
  { id: newId(), title: 'عرض نهاية الأسبوع', body: 'ضاعف عملاتك حتى يوم الأحد', audience: 'المشترون', sent: '2026-06-18', status: 'sent' },
  { id: newId(), title: 'صيانة مجدولة', body: 'سيتوقف التطبيق 30 دقيقة يوم الجمعة', audience: 'الجميع', sent: '', status: 'draft' },
];

export const seedUploadTargets: UploadTarget[] = [
  { id: newId(), name: 'صور الهدايا', bucket: 'gifts', maxMb: 5, formats: 'png, svga, vap' },
  { id: newId(), name: 'البنرات', bucket: 'banners', maxMb: 3, formats: 'jpg, png, webp' },
  { id: newId(), name: 'الصور الرمزية', bucket: 'avatars', maxMb: 2, formats: 'jpg, png' },
  { id: newId(), name: 'أصوات التطبيق', bucket: 'sounds', maxMb: 10, formats: 'mp3, wav' },
  { id: newId(), name: 'ملفات النسخ الاحتياطي', bucket: 'backups', maxMb: 200, formats: 'zip, sql, json' },
];

export const defaultAppSettings: AppSettings = {
  appName: 'Ahla Live',
  tagline: 'تطبيق الدردشة الصوتية',
  supportEmail: 'support@ahla.live',
  website: 'https://ahla.live',
  currency: 'USD',
  defaultLang: 'ar',
  timezone: 'Asia/Riyadh',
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
  paymentKey: '',
  webhookUrl: '',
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
  banners: 'data:banners',
  giftArt: 'data:giftArt',
  admins: 'data:admins',
  levels: 'data:levels',
  store: 'data:store',
  notifications: 'data:notifications',
  uploadTargets: 'data:uploadTargets',
  media: 'data:media',
} as const;
