import { getLocalDateKey } from './checkInDate';

export type QuickMood = 'Hard' | 'Okay' | 'Good';
export type QuickUrge = 'None' | 'Some' | 'Strong';
export const contextChoices = {
  stress: ['Low', 'Moderate', 'High'],
  sleep: ['Poor', 'Fair', 'Restful'],
  environment: ['Alone', 'With people', 'Work or school', 'Out and about', 'Other'],
} as const;
export type QuickContext = { [K in keyof typeof contextChoices]?: (typeof contextChoices)[K][number] };
export type QuickEntry = { day: string; mood?: QuickMood; urge?: QuickUrge } & QuickContext;
export const reflectionFields = [
  { key: 'urge', label: 'Cravings', choices: ['None', 'Some', 'Strong'] },
  { key: 'mood', label: 'How you felt', choices: ['Hard', 'Okay', 'Good'] },
  { key: 'stress', label: 'Stress', choices: contextChoices.stress },
  { key: 'sleep', label: 'Sleep', choices: contextChoices.sleep },
  { key: 'environment', label: 'Environment', choices: contextChoices.environment },
] as const;
export function reflectionSummary(entries: QuickEntry[]) {
  const recent = [...entries].sort((a,b) => a.day.localeCompare(b.day)).slice(-7);
  return { count: recent.length, fields: reflectionFields.map(({key,label,choices}) => {
    const answered = recent.flatMap(entry => entry[key] ? [entry[key]] : []);
    return { key, label, answered: answered.length, values: choices.map(value => ({
      value, count: answered.filter(x => x === value).length,
    })).filter(x => x.count > 0) };
  }) };
}


export function parseSoberDate(input: string, now = new Date()): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d), 12);
  return getLocalDateKey(date) === match[0] && match[0] <= getLocalDateKey(now)
    ? date.toISOString()
    : null;
}

export function validSoberDate(input?: string): boolean {
  return !!input && Number.isFinite(new Date(input).getTime());
}

export function recoveryDays(input: string | undefined, now = new Date()): number | null {
  if (!validSoberDate(input)) return null;
  const serialDay = (date: Date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  return Math.max(0, serialDay(now) - serialDay(new Date(input!)));
}

export function saveQuickEntry(entries: QuickEntry[], entry: QuickEntry): QuickEntry[] {
  return [...entries.filter((x) => x.day !== entry.day), entry].sort((a, b) => a.day.localeCompare(b.day));
}

export function latestPattern(entries: QuickEntry[]) {
  const recent = entries.slice(-7);
  if (recent.length < 3) return null;
  return {
    sample: recent.length,
    strong: recent.filter((e) => e.urge === 'Strong').length,
    good: recent.filter((e) => e.mood === 'Good').length,
  };
}

/** Describes co-occurrence only. Missing answers and small groups are never interpreted. */
export function cravingContext(entries: QuickEntry[], factor: keyof QuickContext) {
  const recent = [...entries].sort((a,b) => a.day.localeCompare(b.day)).slice(-7);
  return contextChoices[factor].map(value => {
    const paired = recent.filter(x => x[factor] === value && !!x.urge);
    return { value, paired: paired.length, strong: paired.filter(x => x.urge === 'Strong').length };
  }).filter(x => x.paired >= 2);
}
