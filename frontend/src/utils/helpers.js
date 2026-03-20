// Utility helpers for shared frontend logic

// Avatar colors based on name
const AVATAR_COLORS = [
  ['#6c63ff', '#1a1a35'],
  ['#22c55e', '#0f2e1a'],
  ['#f59e0b', '#2e1f0a'],
  ['#ef4444', '#2e0a0a'],
  ['#3b82f6', '#0a1a2e'],
  ['#a855f7', '#1e0a2e'],
  ['#06b6d4', '#0a1e22'],
];

export function getAvatarColor(name = '') {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

// Status config
export const STATUS_CONFIG = {
  'todo': { label: 'To Do', color: '#5c5c8a', bg: 'rgba(92,92,138,0.12)', dot: '#5c5c8a' },
  'in-progress': { label: 'In Progress', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', dot: '#3b82f6' },
  'done': { label: 'Done', color: '#22c55e', bg: 'rgba(34,197,94,0.12)', dot: '#22c55e' },
  'delayed': { label: 'Delayed', color: '#ef4444', bg: 'rgba(239,68,68,0.12)', dot: '#ef4444' },
};

export const PRIORITY_CONFIG = {
  'low': { label: 'Low', color: '#5c5c8a' },
  'medium': { label: 'Medium', color: '#f59e0b' },
  'high': { label: 'High', color: '#ef4444' },
  'critical': { label: 'Critical', color: '#ff2d55' },
};

export const CATEGORY_CONFIG = {
  'backend': { label: 'Backend', color: '#6c63ff', icon: '⚙️' },
  'frontend': { label: 'Frontend', color: '#3b82f6', icon: '🎨' },
  'design': { label: 'Design', color: '#a855f7', icon: '✏️' },
  'infrastructure': { label: 'Infra', color: '#f59e0b', icon: '🏗️' },
  'research': { label: 'Research', color: '#06b6d4', icon: '🔬' },
  'testing': { label: 'Testing', color: '#22c55e', icon: '🧪' },
  'devops': { label: 'DevOps', color: '#ff6b35', icon: '🚀' },
};

// Risk color
export function getRiskConfig(score) {
  if (score >= 60) return { level: 'high', color: '#ef4444', label: 'High Risk', bg: 'rgba(239,68,68,0.12)' };
  if (score >= 30) return { level: 'medium', color: '#f59e0b', label: 'Med Risk', bg: 'rgba(245,158,11,0.12)' };
  return { level: 'low', color: '#22c55e', label: 'Low Risk', bg: 'rgba(34,197,94,0.12)' };
}

// Format date
export function fmtDate(date) {
  if (!date) return '—';
  const d = new Date(date);
  const now = new Date();
  const diff = Math.round((d - now) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 0) return `In ${diff}d`;
  return `${Math.abs(diff)}d ago`;
}

// Reliability color
export function reliabilityColor(val) {
  if (val >= 0.75) return '#22c55e';
  if (val >= 0.5) return '#f59e0b';
  return '#ef4444';
}
