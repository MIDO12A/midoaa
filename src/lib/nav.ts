export interface NavItem {
  to: string;
  label: string;
  icon: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    title: 'group.overview',
    items: [
      { to: '/', label: 'nav.dashboard', icon: 'LayoutDashboard' },
      { to: '/analytics', label: 'nav.analytics', icon: 'BarChart3' },
      { to: '/reports', label: 'nav.reports', icon: 'FileText' },
    ],
  },
  {
    title: 'group.users',
    items: [
      { to: '/users', label: 'nav.users', icon: 'Users' },
      { to: '/vip', label: 'nav.vip', icon: 'Crown' },
      { to: '/agencies', label: 'nav.agencies', icon: 'Handshake' },
    ],
  },
  {
    title: 'group.gifts',
    items: [
      { to: '/gifts', label: 'nav.gifts', icon: 'Gift' },
      { to: '/store', label: 'nav.store', icon: 'Store' },
      { to: '/gift-items', label: 'nav.giftItems', icon: 'Package' },
      { to: '/categories', label: 'nav.categories', icon: 'Tag' },
    ],
  },
  {
    title: 'group.rooms',
    items: [
      { to: '/rooms', label: 'nav.rooms', icon: 'DoorOpen' },
      { to: '/room-cup', label: 'nav.roomCup', icon: 'Trophy' },
      { to: '/game-pool', label: 'nav.gamePool', icon: 'Gamepad2' },
      { to: '/lucky-gifts', label: 'nav.luckyGifts', icon: 'Sparkles' },
    ],
  },
  {
    title: 'group.revenue',
    items: [
      { to: '/recharge', label: 'nav.recharge', icon: 'Coins' },
      { to: '/recharge-event', label: 'nav.rechargeEvent', icon: 'Zap' },
    ],
  },
  {
    title: 'group.content',
    items: [
      { to: '/design', label: 'nav.design', icon: 'Palette' },
      { to: '/banners', label: 'nav.banners', icon: 'SlidersHorizontal' },
      { to: '/emojis', label: 'nav.emojis', icon: 'Smile' },
      { to: '/backgrounds', label: 'nav.backgrounds', icon: 'Image' },
      { to: '/sounds', label: 'nav.sounds', icon: 'Volume2' },
      { to: '/notifications', label: 'nav.notifications', icon: 'Bell' },
      { to: '/updates', label: 'nav.updates', icon: 'Rocket' },
    ],
  },
  {
    title: 'group.system',
    items: [
      { to: '/admins', label: 'nav.admins', icon: 'Shield' },
      { to: '/permissions', label: 'nav.permissions', icon: 'KeyRound' },
      { to: '/logs', label: 'nav.logs', icon: 'History' },
      { to: '/settings', label: 'nav.settings', icon: 'Settings' },
    ],
  },
];
