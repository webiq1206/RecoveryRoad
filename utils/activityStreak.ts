/** Consecutive completed day keys, allowing today to still be in progress. */
export function activityStreak(
  completedDays: Iterable<string>,
  today: string,
  shift: (day: string, delta: number) => string,
): number {
  const days = new Set(completedDays);
  let cursor = days.has(today) ? today : shift(today, -1);
  let length = 0;
  while (days.delete(cursor)) {
    length++;
    cursor = shift(cursor, -1);
  }
  return length;
}
