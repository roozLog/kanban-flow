function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function parse(dueDate: string): Date {
  const [y, m, d] = dueDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isOverdue(dueDate: string): boolean {
  return parse(dueDate).getTime() < startOfToday().getTime();
}

/** 오늘까지 남은 일수. 오늘이면 0, 지났으면 음수. */
export function daysUntil(dueDate: string): number {
  return Math.round((parse(dueDate).getTime() - startOfToday().getTime()) / 86400000);
}

export const SOON_DAYS = 3;

export type DueUrgency = 'overdue' | 'today' | 'soon' | 'normal';

export function dueUrgency(dueDate: string): DueUrgency {
  const n = daysUntil(dueDate);
  if (n < 0) return 'overdue';
  if (n === 0) return 'today';
  return n <= SOON_DAYS ? 'soon' : 'normal';
}

/** '2026-11-20' -> '11월 20일' (+ ' · 지남' / ' · 오늘' / ' · D-3') */
export function formatDue(dueDate: string): string {
  const d = parse(dueDate);
  const label = `${d.getMonth() + 1}월 ${d.getDate()}일`;
  const urgency = dueUrgency(dueDate);
  if (urgency === 'overdue') return `${label} · 지남`;
  if (urgency === 'today') return `${label} · 오늘`;
  if (urgency === 'soon') return `${label} · D-${daysUntil(dueDate)}`;
  return label;
}
