export interface RoomSeat {
  index: number;
  userId: string;
  userName: string;
  muted: boolean;
  locked: boolean;
}

export interface RoomGift {
  id: string;
  from: string;
  to: string;
  gift: string;
  emoji: string;
  count: number;
  coins: number;
  at: string;
}

export interface RoomRow {
  id: string;
  name: string;
  host: string;
  hostId: string;
  /** 9-digit room id users type to join. */
  roomNo: string;
  image: string;
  background: string;
  category: string;
  listeners: number;
  status: 'live' | 'closed';
  pinned: boolean;
  locked: boolean;
  /** Rooms with seats require approval before speaking. */
  password: string;
  country: string;
  createdAt: string;
  seats: RoomSeat[];
  gifts: RoomGift[];
}

export const ROOM_CATEGORIES = ['عامة', 'موسيقى', 'ألعاب', 'محادثة', 'تعليم', 'مناسبات'];

export const seedRooms: RoomRow[] = [
  {
    id: 'rm-1', name: 'ليلة طربية', host: 'سارة', hostId: '10002', roomNo: '100000001',
    image: '', background: '', category: 'موسيقى', listeners: 842, status: 'live', pinned: true,
    locked: false, password: '', country: 'مصر', createdAt: '2026-12-28 20:10',
    seats: [
      { index: 1, userId: '10002', userName: 'سارة', muted: false, locked: false },
      { index: 2, userId: '10001', userName: 'أحمد محمود', muted: false, locked: false },
      { index: 3, userId: '10007', userName: 'منة الله', muted: true, locked: false },
      { index: 4, userId: '', userName: '', muted: false, locked: false },
      { index: 5, userId: '', userName: '', muted: false, locked: true },
    ],
    gifts: [
      { id: 'rg-1', from: 'أحمد محمود', to: 'سارة', gift: 'قلعة', emoji: '🏰', count: 2, coins: 20000, at: '20:42' },
      { id: 'rg-2', from: 'منة الله', to: 'سارة', gift: 'وردة', emoji: '🌹', count: 120, coins: 120, at: '20:48' },
      { id: 'rg-3', from: 'خالد سعيد', to: 'أحمد محمود', gift: 'صاروخ', emoji: '🚀', count: 1, coins: 2000, at: '21:02' },
    ],
  },
  {
    id: 'rm-2', name: 'Challenge Arena', host: 'Omar', hostId: '10003', roomNo: '100000002',
    image: '', background: '', category: 'ألعاب', listeners: 716, status: 'live', pinned: false,
    locked: false, password: '', country: 'الإمارات', createdAt: '2026-12-28 19:30',
    seats: [
      { index: 1, userId: '10003', userName: 'Omar Hassan', muted: false, locked: false },
      { index: 2, userId: '10008', userName: 'Yousef Karim', muted: false, locked: false },
      { index: 3, userId: '', userName: '', muted: false, locked: false },
    ],
    gifts: [
      { id: 'rg-4', from: 'Yousef Karim', to: 'Omar Hassan', gift: 'تاج', emoji: '👑', count: 3, coins: 1500, at: '20:15' },
    ],
  },
  {
    id: 'rm-3', name: 'هدوء المساء', host: 'نور', hostId: '10004', roomNo: '100000003',
    image: '', background: '', category: 'محادثة', listeners: 594, status: 'live', pinned: false,
    locked: true, password: '1234', country: 'الأردن', createdAt: '2026-12-28 21:05',
    seats: [
      { index: 1, userId: '10004', userName: 'نور الدين', muted: false, locked: false },
      { index: 2, userId: '10011', userName: 'Mona Farouk', muted: true, locked: false },
    ],
    gifts: [],
  },
  {
    id: 'rm-4', name: 'Karaoke Night', host: 'Layla', hostId: '10005', roomNo: '100000004',
    image: '', background: '', category: 'موسيقى', listeners: 488, status: 'live', pinned: false,
    locked: false, password: '', country: 'المغرب', createdAt: '2026-12-28 18:52',
    seats: [
      { index: 1, userId: '10005', userName: 'Layla Ibrahim', muted: false, locked: false },
      { index: 2, userId: '10012', userName: 'Tarek Nabil', muted: false, locked: false },
      { index: 3, userId: '', userName: '', muted: false, locked: false },
      { index: 4, userId: '', userName: '', muted: false, locked: false },
    ],
    gifts: [
      { id: 'rg-5', from: 'Tarek Nabil', to: 'Layla Ibrahim', gift: 'وردة', emoji: '🌹', count: 50, coins: 50, at: '19:20' },
    ],
  },
  {
    id: 'rm-5', name: 'غرفة الدعم', host: 'Hassan', hostId: '10006', roomNo: '100000005',
    image: '', background: '', category: 'عامة', listeners: 302, status: 'closed', pinned: false,
    locked: false, password: '', country: 'الكويت', createdAt: '2026-12-27 14:00',
    seats: [{ index: 1, userId: '10006', userName: 'Hassan Mostafa', muted: true, locked: false }],
    gifts: [],
  },
];
