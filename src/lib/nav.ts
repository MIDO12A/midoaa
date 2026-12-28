export interface NavItem {
  to: string;
  label: string;
  icon: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/** The five top-level destinations, mirroring the reference sidebar. */
export const primaryNav: NavItem[] = [
  { to: '/', label: 'nav.dashboard', icon: 'Grid2x2' },
  { to: '/users', label: 'nav.users', icon: 'Users' },
  { to: '/rooms', label: 'nav.rooms', icon: 'Mic' },
  { to: '/gifts', label: 'nav.gifts', icon: 'Gift' },
  { to: '/reports', label: 'nav.reports', icon: 'ChartColumn' },
];

/** Everything else, grouped by the area of the app it administers. */
export const navGroups: NavGroup[] = [
  {
    title: 'group.users',
    items: [
      { to: '/vip', label: 'nav.vip', icon: 'Crown' },
      { to: '/levels', label: 'nav.levels', icon: 'TrendingUp' },
      { to: '/badges', label: 'nav.badges', icon: 'Award' },
      { to: '/agencies', label: 'nav.agencies', icon: 'Handshake' },
    ],
  },
  {
    title: 'group.gifts',
    items: [
      { to: '/store', label: 'nav.store', icon: 'Store' },
      { to: '/gift-items', label: 'nav.giftItems', icon: 'Package' },
      { to: '/categories', label: 'nav.categories', icon: 'Tag' },
      { to: '/lucky-gifts', label: 'nav.luckyGifts', icon: 'Sparkles' },
      { to: '/user-gifting', label: 'nav.userGifting', icon: 'Send' },
    ],
  },
  {
    title: 'group.rooms',
    items: [
      { to: '/room-cup', label: 'nav.roomCup', icon: 'Trophy' },
      { to: '/game-pool', label: 'nav.gamePool', icon: 'Gamepad2' },
      { to: '/backgrounds', label: 'nav.backgrounds', icon: 'Image' },
      { to: '/audio-settings', label: 'nav.audioSettings', icon: 'Volume2' },
    ],
  },
  {
    title: 'group.revenue',
    items: [
      { to: '/recharge', label: 'nav.recharge', icon: 'Coins' },
      { to: '/recharge-event', label: 'nav.rechargeEvent', icon: 'Zap' },
      { to: '/tasks-manager', label: 'nav.tasksManager', icon: 'CheckSquare' },
    ],
  },
  {
    title: 'group.content',
    items: [
      { to: '/design-center', label: 'nav.design', icon: 'Palette' },
      { to: '/banners', label: 'nav.banners', icon: 'SlidersHorizontal' },
      { to: '/banner-rotator', label: 'nav.bannerRotator', icon: 'RotateCw' },
      { to: '/gift-banners', label: 'nav.giftBanners', icon: 'ImagePlus' },
      { to: '/emojis', label: 'nav.emojis', icon: 'Smile' },
      { to: '/notifications', label: 'nav.notifications', icon: 'Bell' },
      { to: '/app-updates', label: 'nav.updates', icon: 'Rocket' },
    ],
  },
  {
    title: 'group.system',
    items: [
      { to: '/admins', label: 'nav.admins', icon: 'Shield' },
      { to: '/audit', label: 'nav.audit', icon: 'History' },
      { to: '/admin-reports', label: 'nav.adminReports', icon: 'ClipboardList' },
      { to: '/permissions', label: 'nav.permissions', icon: 'KeyRound' },
      { to: '/error-analysis', label: 'nav.errors', icon: 'Bug' },
      { to: '/settings', label: 'nav.settings', icon: 'Settings' },
    ],
  },
];

/** Flat lookup used by the header to title the current page. */
export const allNav: NavItem[] = [...primaryNav, ...navGroups.flatMap((g) => g.items)];
