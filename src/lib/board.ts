import type { Lang } from './i18n';

export type Priority = 'low' | 'high' | 'completed';
export type ColumnId = 'todo' | 'progress' | 'done';

export interface Member {
  name: string;
  role: string;
}

export interface TaskItem {
  id: string;
  title: string;
  desc: string;
  priority: Priority;
  column: ColumnId;
  projectId: string;
  assignees: string[];
  comments: number;
  files: number;
  /** Inline art for the card thumbnail — no external image needed. */
  thumb?: 'plants' | 'flowers' | 'rooms' | 'phones' | 'none';
}

export interface Project {
  id: string;
  name: string;
  tint: string;
}

/** Deterministic soft avatar colour from a name — keeps the board looking hand-tuned. */
export function avatarTint(name: string): string {
  const palette = [
    'linear-gradient(135deg,#a78bfa,#8b5cf6)',
    'linear-gradient(135deg,#fbbf24,#f59e0b)',
    'linear-gradient(135deg,#34d399,#10b981)',
    'linear-gradient(135deg,#60a5fa,#3b82f6)',
    'linear-gradient(135deg,#fb7185,#f43f5e)',
    'linear-gradient(135deg,#f472b6,#db2777)',
    'linear-gradient(135deg,#22d3ee,#0891b2)',
  ];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const members: Member[] = [
  { name: 'Anima Agrawal', role: 'Product Lead' },
  { name: 'منة الله', role: 'UI Designer' },
  { name: 'Omar Hassan', role: 'iOS Dev' },
  { name: 'Sara Ali', role: 'Research' },
  { name: 'Yousef Karim', role: 'Android Dev' },
];

export const projects: Project[] = [
  { id: 'mobile-app', name: 'Mobile App', tint: '#8b5cf6' },
  { id: 'website', name: 'Website Redesign', tint: '#f59e0b' },
  { id: 'design-system', name: 'Design System', tint: '#c4b5fd' },
  { id: 'wireframes', name: 'Wireframes', tint: '#3b82f6' },
];

export const columns: { id: ColumnId; label: string; bar: string }[] = [
  { id: 'todo', label: 'board.todo', bar: '#6366f1' },
  { id: 'progress', label: 'board.progress', bar: '#f59e0b' },
  { id: 'done', label: 'board.done', bar: '#22c55e' },
];

export const seedTasks: TaskItem[] = [
  {
    id: 't1',
    title: 'Brainstorming',
    desc: "Brainstorming brings team members' diverse experience into play.",
    priority: 'low', column: 'todo', projectId: 'mobile-app',
    assignees: ['Anima Agrawal', 'Sara Ali', 'Omar Hassan'],
    comments: 12, files: 0, thumb: 'none',
  },
  {
    id: 't2',
    title: 'Research',
    desc: 'User research helps you to create an optimal product for users.',
    priority: 'high', column: 'todo', projectId: 'mobile-app',
    assignees: ['منة الله', 'Anima Agrawal'],
    comments: 10, files: 3, thumb: 'none',
  },
  {
    id: 't3',
    title: 'Wireframes',
    desc: 'Low fidelity wireframes include the most basic content and visuals.',
    priority: 'high', column: 'todo', projectId: 'mobile-app',
    assignees: ['Omar Hassan', 'Yousef Karim'],
    comments: 8, files: 2, thumb: 'none',
  },
  {
    id: 't4',
    title: 'Onboarding Illustrations',
    desc: 'A calm set of illustrations for the first-run experience.',
    priority: 'low', column: 'progress', projectId: 'mobile-app',
    assignees: ['منة الله', 'Sara Ali', 'Anima Agrawal'],
    comments: 14, files: 15, thumb: 'flowers',
  },
  {
    id: 't5',
    title: 'Moodboard',
    desc: 'Colour, texture and light references for the redesign.',
    priority: 'low', column: 'progress', projectId: 'mobile-app',
    assignees: ['منة الله'],
    comments: 9, files: 10, thumb: 'plants',
  },
  {
    id: 't6',
    title: 'Mobile App Design',
    desc: 'Final screens for onboarding, home and profile.',
    priority: 'completed', column: 'done', projectId: 'mobile-app',
    assignees: ['Anima Agrawal', 'Omar Hassan'],
    comments: 12, files: 15, thumb: 'phones',
  },
  {
    id: 't7',
    title: 'Design System',
    desc: 'It just needs to adapt the UI from what you did before.',
    priority: 'completed', column: 'done', projectId: 'mobile-app',
    assignees: ['منة الله', 'Sara Ali', 'Yousef Karim'],
    comments: 12, files: 15, thumb: 'rooms',
  },
];

export const priorityTone: Record<Priority, { bg: string; fg: string; key: string }> = {
  low: { bg: '#fff1e7', fg: '#c2410c', key: 'prio.low' },
  high: { bg: '#ffe4e6', fg: '#be123c', key: 'prio.high' },
  completed: { bg: '#dcfce7', fg: '#15803d', key: 'prio.completed' },
};
