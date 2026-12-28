export interface NavItem {
  to: string;
  label: string;
  icon: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const primaryNav: NavItem[] = [
  { to: '/', label: 'nav.dashboard', icon: 'Grid2x2' },
  { to: '/users', label: 'nav.users', icon: 'Users' },
  { to: '/rooms', label: 'nav.rooms', icon: 'Mic' },
  { to: '/gifts', label: 'nav.gifts', icon: 'Gift' },
  { to: '/reports', label: 'nav.reports', icon: 'ChartColumn' },
];

export const navGroups: NavGroup[] = [
  {
    title: 'group.users',
    items: [
      { to: '/vip', label: 'nav.vip', icon: 'Crown' },
      { to: '/levels', label: 'nav.levels', icon: 'TrendingUp' },
      { to: '/badges', label: 'nav.badges', icon: 'Award' },
      { to: '/agencies', label: 'nav.agencies', icon: 'Handshake' },
      { to: '/management-disbursement', label: 'nav.disbursement', icon: 'Wallet' },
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
      { to: '/games', label: 'nav.games', icon: 'Gamepad2' },
      { to: '/game-links', label: 'nav.gameLinks', icon: 'Link2' },
      { to: '/game-win-banners', label: 'nav.winBanners', icon: 'PartyPopper' },
      { to: '/webview-events', label: 'nav.webEvents', icon: 'Globe' },
      { to: '/events', label: 'nav.events', icon: 'CalendarDays' },
      { to: '/backgrounds', label: 'nav.backgrounds', icon: 'Image' },
      { to: '/audio-settings', label: 'nav.audioSettings', icon: 'Volume2' },
    ],
  },
  {
    title: 'group.revenue',
    items: [
      { to: '/recharge', label: 'nav.recharge', icon: 'Coins' },
      { to: '/recharge-activation', label: 'nav.rechargeActivation', icon: 'CircleDollarSign' },
      { to: '/recharge-event', label: 'nav.rechargeEvent', icon: 'Zap' },
      { to: '/tasks-manager', label: 'nav.tasksManager', icon: 'CheckSquare' },
    ],
  },
  {
    title: 'group.content',
    items: [
      { to: '/design-center', label: 'nav.design', icon: 'Palette' },
      { to: '/app-screens', label: 'nav.appScreens', icon: 'LayoutTemplate' },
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
      { to: '/moderation', label: 'nav.moderation', icon: 'ShieldCheck' },
      { to: '/policies', label: 'nav.policies', icon: 'ScrollText' },
      { to: '/admins', label: 'nav.admins', icon: 'Shield' },
      { to: '/audit', label: 'nav.audit', icon: 'History' },
      { to: '/admin-reports', label: 'nav.adminReports', icon: 'ClipboardList' },
      { to: '/permissions', label: 'nav.permissions', icon: 'KeyRound' },
      { to: '/error-analysis', label: 'nav.errors', icon: 'Bug' },
      { to: '/settings', label: 'nav.settings', icon: 'Settings' },
    ],
  },
];

export const allNav: NavItem[] = [...primaryNav, ...navGroups.flatMap((g) => g.items)];
