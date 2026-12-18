import { getLocalDateKey } from './checkInDate';

export const historyEventKeys = ['loggedUrges', 'loggedSlips'] as const;
export type HistoryEventKey = typeof historyEventKeys[number];

export function countHistoryLogs(
  urges: readonly { timestamp: string }[],
  timeline: readonly { type: string; date: string }[],
  start: string,
  end: string,
) {
  const days: Record<string, Partial<Record<HistoryEventKey, number>>> = Object.create(null);
  const totals: Record<HistoryEventKey, number> = { loggedUrges: 0, loggedSlips: 0 };
  function add(day: string, kind: HistoryEventKey) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < start || day > end) return;
    const counts = days[day] ??= {};
    counts[kind] = (counts[kind] ?? 0) + 1;
    totals[kind]++;
  }
  for (const entry of urges) {
    const date = new Date(entry.timestamp);
    if (!Number.isNaN(date.getTime())) add(getLocalDateKey(date), 'loggedUrges');
  }
  // The recovery timeline is authoritative: don't also count the mirror in the app store.
  for (const entry of timeline) if (entry.type === 'relapse') add(entry.date, 'loggedSlips');
  return { days, totals };
}
