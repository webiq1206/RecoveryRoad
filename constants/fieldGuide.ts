export const GUIDE_ROOT = 'https://recoveryroad.app';
const milestoneAnchors = [
  {days:1,title:'The first step',body:'Starting matters. You only need one next step today.',prompt:'What could make the next hour a little easier?',action:'Check in',route:'/quick-check-in'},
  {days:7,title:'One week in',body:'A week can hold a lot. Notice what actually helped you get here.',prompt:'What time of day felt hardest this week?',action:'Make a plan',route:'hard-hour'},
  {days:14,title:'Two weeks in',body:'You don’t have to feel steady every day for this to count.',prompt:'Who or what helped you on a difficult day?',action:'Write a note',route:'/new-journal'},
  {days:21,title:'Three weeks of change',body:'A familiar situation can still catch you off guard. You can plan for it.',prompt:'What’s one situation you could prepare for this week?',action:'Prepare for a trigger',route:'trigger'},
  {days:30,title:'1 month',body:'Give yourself a moment to notice what you’ve practiced, not just what you stopped.',prompt:'What’s one routine you want to keep?',action:'Write a note',route:'/new-journal'},
  {days:60,title:'2 months',body:'Recovery can feel quiet. That doesn’t make the quieter days less valuable.',prompt:'Which habit is worth keeping even when no one sees it?',action:'Reflect',route:'values'},
  {days:90,title:'Three months',body:'You can build on what helped without expecting every day to feel the same.',prompt:'What would you tell yourself on one of the harder days?',action:'Write a note',route:'/new-journal'},
  {days:180,title:'Six months',body:'There’s room to notice the parts of life you want more of.',prompt:'What is one thing you want to make more room for?',action:'Set a small goal',route:'life-goals'},
  {days:365,title:'One full year',body:'Pause to recognize the work behind the number. There’s no right way to mark it.',prompt:'What helped you get here, and what do you want to carry forward?',action:'Reflect',route:'purpose'},
] as const;

export type Milestone = { days: number; months?: number; title: string; body: string; prompt: string; action: string; route: string };
const shortMilestones: Milestone[] = [
  {days:3,title:'Finding your footing',body:'Notice one thing that made it easier to get through today.',prompt:'What helped me take the next step?',action:'Write a note',route:'/new-journal'},
  {days:5,title:'Learning the pattern',body:'Some moments ask more of you than others. Notice what was happening around one of them.',prompt:'What made a difficult moment a little more manageable?',action:'Write a note',route:'/new-journal'},
  {days:9,title:'Settling in',body:'Give yourself credit for the ordinary choices that are easy to overlook.',prompt:'What small choice would I like to repeat?',action:'Write a note',route:'/new-journal'},
  {days:11,title:'Making room',body:'Notice what you want more of, not only what you are trying to leave behind.',prompt:'What could I make a little more room for this week?',action:'Write a note',route:'/new-journal'},
  {days:16,title:'Seeing what helps',body:'You do not have to figure everything out at once. Keep what is helping today.',prompt:'Which person, place, or routine has helped lately?',action:'Write a note',route:'/new-journal'},
  {days:19,title:'Building your rhythm',body:'The rhythm you build can be simple enough to keep on a busy day.',prompt:'What is one thing I can make easier for myself tomorrow?',action:'Write a note',route:'/new-journal'},
  {days:23,title:'Steady progress',body:'Progress can be quiet. Think about something you handled differently this time.',prompt:'What choice am I glad I made?',action:'Write a note',route:'/new-journal'},
  {days:25,title:'Giving yourself credit',body:'Take a minute to notice the effort behind the days, including the hard ones.',prompt:'What would I thank myself for today?',action:'Write a note',route:'/new-journal'},
  {days:28,title:'Looking ahead',body:'As you approach the end of the month, choose one useful thing to carry forward.',prompt:'What would I like to keep doing next month?',action:'Write a note',route:'/new-journal'},
];
const extraMilestones: Milestone[] = Array.from({length:22}, (_, i) => 30 + i * 15)
  .filter(days => !milestoneAnchors.some(m => m.days === days))
  .map(days => ({
    days, title: `${days / 30} months`,
    body: 'Take a moment to notice what has changed since your last milestone.',
    prompt: 'What helped you recently, and what would you like to keep doing?',
    action: 'Write a note', route: '/new-journal',
  }));
const laterMilestones: Milestone[] = Array.from({length: 12}, (_, i) => 16 + i * 4).map(months => ({
  days: Math.round(months * 365 / 12), // Stable route ID; actual target is the calendar anniversary.
  months,
  title: months % 12 === 0 ? (months / 12) + ' years' : months + ' months',
  body: 'Pause and reflect on what you want to keep doing at this point in your recovery.',
  prompt: 'What’s changed since the last milestone, and what do you want to carry forward?',
  action: 'Write a note', route: '/new-journal',
}));
export const milestones: Milestone[] = [...milestoneAnchors, ...shortMilestones, ...extraMilestones, ...laterMilestones].sort((a,b) => a.days-b.days);
export const milestoneLabel = (m: Milestone, targetDays = m.days) => {
  const name = m.days === 90 ? '3 months' : m.days === 180 ? '6 months' : m.title;
  return 'Day ' + targetDays + ' · ' + name;
};

export function milestoneTargetDays(m: Milestone, soberDate?: string) {
  if (!m.months || !soberDate) return m.days;
  const start = new Date(soberDate);
  if (!Number.isFinite(start.getTime())) return m.days;
  const y = start.getFullYear(), month = start.getMonth(), d = start.getDate();
  const lastDay = new Date(y, month + m.months + 1, 0).getDate();
  return (Date.UTC(y, month + m.months, Math.min(d, lastDay)) - Date.UTC(y, month, d)) / 86400000;
}

export const exercises = {
  'hard-hour': { title:'Plan for a hard hour', intro:'Pick a time that tends to be difficult. Decide on one small thing you can do instead.', prompt:'If I feel an urge at ___, I will ___ first.', source:'/blog/boredom-biggest-relapse-trigger/' },
  'ask-support': { title:'Ask for support', intro:'Think of one person who listens without fixing. You decide whether to reach out; this draft never sends anything.', prompt:'Would you be up for checking in with me ___?', source:'/blog/how-to-tell-someone-you-are-sober/' },
  trigger: { title:'Prepare for a trigger', intro:'Pick one situation you can plan for. Make the old choice harder to reach and the next step easier.', prompt:'When I notice ___, I will take ___ as my next step.', source:'/blog/alcohol-cravings-first-90-days/' },
  'self-worth': {title:'Self-Worth',intro:'Notice a quality in yourself beyond any count or habit.',prompt:'One thing I respect about myself is ___.'},
  values: {title:'Values',intro:'Choose one thing you want your actions to reflect.',prompt:'This week I can practice ___ by ___.'},
  purpose: {title:'Purpose',intro:'Think about what feels meaningful, even on an ordinary day.',prompt:'Something I want to make more room for is ___.'},
  'life-goals': {title:'Life Goals',intro:'Choose one small step toward something you want.',prompt:'My next step is ___, and I can do it ___.'},
  'future-self': {title:'Think ahead',intro:'What would you like to have more room for: time with someone, money for something you value, or a steadier routine?',prompt:'I’d like more room for ___. One change I can make is ___.',source:'/tools/future-self/'},
  why: {title:'Why I started',intro:'This is only for you. One sentence is enough, and a reason can change over time.',prompt:'Today matters to me because ___.'},
} as const;
export type ExerciseId = keyof typeof exercises;
export const workbook: ExerciseId[] = ['self-worth','values','purpose','life-goals'];
