import { addDaysToDateKey } from './checkInDate';
import type { QuickEntry } from './previewRecovery';

export const canAddReminder = (
  premium: boolean, entries: readonly {text?: string; photo?: boolean}[], kind: 'text' | 'photo', editing = false,
) => premium || editing || !entries.some(entry => entry[kind]);

export function trackerSelection(selected: string[], name: string, premium: boolean) {
  if (selected.includes(name)) return selected.filter(value => value !== name);
  return premium ? [...selected, name] : [name];
}

export function chartWindow(today: string, range: 7 | 14 | 30, page: number, premium: boolean) {
  const span = premium ? range : 7;
  const end = addDaysToDateKey(today, premium ? -span * Math.max(0, page) : 0);
  return { end, span, start: addDaysToDateKey(end, 1 - span) };
}

export function weekEntries(entries: QuickEntry[], today: string) {
  const { start } = chartWindow(today, 7, 0, false);
  return entries.filter(e => e.day >= start && e.day <= today);
}

// A transparent self-rating. Environment is categorical, so it never changes the score.
export function stability(entry?: QuickEntry) {
  if (!entry) return null;
  const values = [
    ['Strong','Some','None'].indexOf(entry.urge ?? ''),
    ['Hard','Okay','Good'].indexOf(entry.mood ?? ''),
    ['High','Moderate','Low'].indexOf(entry.stress ?? ''),
    ['Poor','Fair','Restful'].indexOf(entry.sleep ?? ''),
  ].filter(v => v >= 0);
  return values.length ? Math.round(50 * values.reduce((a,b) => a+b, 0) / values.length) : null;
}

export function dailyTip(entry?: QuickEntry) {
  if (entry?.urge === 'Strong') return 'Try a short breathing exercise or reach out to someone you trust.';
  if (entry?.stress === 'High') return 'What can you put off until tomorrow? Give yourself one quiet minute now.';
  if (entry?.mood === 'Hard') return 'Think of one person you could check in with today.';
  if (entry?.sleep === 'Poor') return 'Pick a time to start winding down tonight and set a gentle reminder.';
  if (entry?.urge === 'Some') return 'Write down what you noticed just before the urge and what helped it pass.';
  return 'Choose one small action you want to repeat tomorrow.';
}

export function patterns(entries: QuickEntry[], journal: {date:string; mood?:number}[], today: string) {
  const recent = weekEntries(entries,today);
  const strong = recent.filter(e => e.urge === 'Strong');
  const lines:string[] = [];
  if (strong.length >= 2) lines.push('You recorded strong urges on ' + strong.length + ' days this week. Consider planning support for a hard moment.');
  for (const field of ['environment','stress','sleep'] as const) {
    const values = new Set(entries.map(e=>e[field]).filter(Boolean));
    for (const value of values) {
      const answered = entries.filter(e=>e[field] === value && e.urge);
      const n = answered.filter(e=>e.urge === 'Strong').length;
      if (answered.length >= 3 && n >= 1) lines.push(value + ' (' + field + ') coincided with strong urges in ' + n + ' of ' + answered.length + ' check-ins.');
    }
  }
  const moods = journal.flatMap(e => typeof e.mood === 'number' && e.mood >= 1 && e.mood <= 5 ? [e.mood] : []);
  if (moods.length >= 3) lines.push('Across ' + moods.length + ' journal entries, your average mood was ' + (moods.reduce((a,b)=>a+b,0)/moods.length).toFixed(1) + ' out of 5.');
  return lines;
}

export const starterPrompts = ['What happened?', 'What did I feel?', 'What might help next time?'];
export const extraPrompts = [
  'What did an urge promise me, and what did I actually need?',
  'Which part of my routine makes a hard hour easier?',
  'When did I feel most like myself this week?',
  'What would I tell a friend who had the day I just had?',
  'What boundary would give me a little more room tomorrow?',
  'What feeling was hardest to name today? Where did I notice it?',
];
