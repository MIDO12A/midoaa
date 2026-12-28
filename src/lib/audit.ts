export interface AuditRow {
  id: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  action: string;
  target: string;
  targetId: string;
  detail: string;
  ip: string;
  at: string;
  level: 'info' | 'warn' | 'danger';
}

export const ACTIONS = [
  'تسجيل الدخول',
  'تعديل مستخدم',
  'حظر مستخدم',
  'إضافة هدية',
  'حذف هدية',
  'تعديل غرفة',
  'إغلاق غرفة',
  'تعديل إعدادات',
  'إضافة مشرف',
  'تعديل صلاحيات',
  'إرسال إشعار',
  'تعديل بنر',
  'سحب أرباح',
  'شحن رصيد',
] as const;

const A = [
  { id: 'ad-1', name: 'Admin', email: 'admin@ahla.live' },
  { id: 'ad-2', name: 'منة الله', email: 'menna@ahla.live' },
  { id: 'ad-3', name: 'Omar Hassan', email: 'omar@ahla.live' },
  { id: 'ad-4', name: 'Rania Adel', email: 'rania@ahla.live' },
];

export const seedAudit: AuditRow[] = [
  { id: 'au-1', ...A[0], action: 'تسجيل الدخول', target: 'اللوحة', targetId: '—', detail: 'دخول ناجح من جهاز جديد', ip: '41.44.12.9', at: '2026-12-28 09:12', level: 'info' },
  { id: 'au-2', ...A[1], action: 'تعديل مستخدم', target: 'أحمد محمود', targetId: '10001', detail: 'رفع المستوى من 41 إلى 42', ip: '41.44.12.31', at: '2026-12-28 09:40', level: 'info' },
  { id: 'au-3', ...A[2], action: 'إغلاق غرفة', target: 'Karaoke Night', targetId: 'room-88', detail: 'إغلاق مخالف لقواعد المحتوى', ip: '156.203.44.7', at: '2026-12-28 10:05', level: 'warn' },
  { id: 'au-4', ...A[1], action: 'حظر مستخدم', target: 'Hassan Mostafa', targetId: '10006', detail: 'بلاغات متكررة - حظر 7 أيام', ip: '41.44.12.31', at: '2026-12-28 10:22', level: 'danger' },
  { id: 'au-5', ...A[0], action: 'إضافة هدية', target: 'قلعة', targetId: 'g-4', detail: 'السعر 10000 عملة، حركة svga', ip: '41.44.12.9', at: '2026-12-28 11:03', level: 'info' },
  { id: 'au-6', ...A[3], action: 'تعديل إعدادات', target: 'عمولة المنصّة', targetId: 'settings', detail: 'من 15% إلى 20%', ip: '102.44.8.15', at: '2026-12-27 16:48', level: 'warn' },
  { id: 'au-7', ...A[2], action: 'إرسال إشعار', target: 'الجميع', targetId: 'nt-2', detail: 'عرض نهاية الأسبوع - 48,213 مستلم', ip: '156.203.44.7', at: '2026-12-27 14:20', level: 'info' },
  { id: 'au-8', ...A[0], action: 'تعديل صلاحيات', target: 'منة الله', targetId: 'ad-2', detail: 'إضافة صلاحية التقارير', ip: '41.44.12.9', at: '2026-12-26 12:31', level: 'info' },
  { id: 'au-9', ...A[1], action: 'شحن رصيد', target: 'Sara Ali', targetId: '10002', detail: 'شحن يدوي 50,000 عملة', ip: '41.44.12.31', at: '2026-12-26 11:10', level: 'info' },
  { id: 'au-10', ...A[3], action: 'سحب أرباح', target: 'وكالة النخبة', targetId: 'ag-2', detail: 'سحب $1,240.00', ip: '102.44.8.15', at: '2026-12-25 18:02', level: 'warn' },
  { id: 'au-11', ...A[2], action: 'تعديل بنر', target: 'حفل نهاية الأسبوع', targetId: 'bn-1', detail: 'تغيير فترة العرض', ip: '156.203.44.7', at: '2026-12-25 09:45', level: 'info' },
  { id: 'au-12', ...A[1], action: 'حذف هدية', target: 'وردة قديمة', targetId: 'g-old', detail: 'إزالة من الكتالوج', ip: '41.44.12.31', at: '2026-12-24 15:30', level: 'danger' },
];

export const AUDIT_LEVELS = ['info', 'warn', 'danger'] as const;
