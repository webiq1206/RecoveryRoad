import { reflectionFields, type QuickEntry } from './previewRecovery';

type Field = typeof reflectionFields[number];
type Metric = Field['key'];
const isChoice = (field: Field, answer: string | undefined): answer is string =>
  !!answer && (field.choices as readonly string[]).includes(answer);
const environmentPhrases: Record<string,string> = {
  'With people': 'you were with other people', Alone: 'you were alone',
  'Work or school': 'you were at work or school', 'Out and about': 'you were out and about',
  Other: 'you chose “Other” for environment',
};
const outcomes = [
  {key:'stress', answer:'High', phrase:'high stress'},
  {key:'urge', answer:'Strong', phrase:'strong cravings'},
  {key:'mood', answer:'Hard', phrase:'a hard day'},
  {key:'sleep', answer:'Poor', phrase:'poor sleep'},
] as const;

export function describeCheckInHistory(entries: readonly QuickEntry[], fields: readonly Field[]): string[] {
  if (!fields.length) return [];
  if (fields.length === 1) {
    const field = fields[0];
    const answers = entries.flatMap(entry => {
      const answer = entry[field.key];
      return isChoice(field, answer) ? [answer] : [];
    });
    if (answers.length < 3) return ['Log a few more answers to see a pattern for this topic.'];
    const ranked = field.choices.map(choice => ({choice, count: answers.filter(answer => answer === choice).length}))
      .sort((a,b) => b.count-a.count);
    const top = ranked.filter(item => item.count === ranked[0].count).map(item => `“${item.choice}”`);
    return top.length === 1
      ? [`Your most common answer was ${top[0]}, on ${ranked[0].count} of ${answers.length} days you answered.`]
      : [`${top.join(' and ')} tied for your most common answer (${ranked[0].count} each across ${answers.length} answered days).`];
  }
  const selected = new Map<Metric, Field>(fields.map(field=>[field.key,field]));
  const contrasts: {outcome: typeof outcomes[number]; context: Metric; answer:string; phrase:string}[] = [
    ...Object.entries(environmentPhrases).flatMap(([answer, phrase]) =>
      outcomes.map(outcome=>({outcome, context:'environment' as const, answer, phrase}))),
    {outcome:outcomes[1], context:'stress', answer:'High', phrase:'you logged high stress'},
    {outcome:outcomes[1], context:'sleep', answer:'Poor', phrase:'you logged poor sleep'},
    {outcome:outcomes[0], context:'sleep', answer:'Poor', phrase:'you logged poor sleep'},
    {outcome:outcomes[2], context:'stress', answer:'High', phrase:'you logged high stress'},
    {outcome:outcomes[2], context:'sleep', answer:'Poor', phrase:'you logged poor sleep'},
  ];
  const patterns: { metric:Metric; magnitude:number; sample:number; text:string }[] = [];
  let enoughOverlap = false;
  for (const {outcome, context, answer, phrase} of contrasts) {
    const contextField = selected.get(context), outcomeField = selected.get(outcome.key);
    if (!contextField || !outcomeField) continue;
    let group = 0, other = 0, groupHits = 0, otherHits = 0;
    for (const entry of entries) {
      const x = entry[context], y = entry[outcome.key];
      if (!isChoice(contextField,x) || !isChoice(outcomeField,y)) continue;
      if (x === answer) {group++; if (y === outcome.answer) groupHits++;}
      else {other++; if (y === outcome.answer) otherHits++;}
    }
    if (group < 3 || other < 3) continue;
    enoughOverlap = true;
    const diff = groupHits / group - otherHits / other;
    if (Math.abs(diff) + Number.EPSILON < .25 || Math.max(groupHits,otherHits) < 2) continue;
    patterns.push({metric:outcome.key,magnitude:Math.abs(diff),sample:group+other,
      text:`You logged ${outcome.phrase} ${diff > 0 ? 'more' : 'less'} often when ${phrase}: ${groupHits} of ${group} days, compared with ${otherHits} of ${other} other days.`});
  }
  const seen = new Set<Metric>();
  const ranked = patterns.sort((a,b)=>b.magnitude-a.magnitude||b.sample-a.sample)
    .filter(pattern=>{if(seen.has(pattern.metric))return false;seen.add(pattern.metric);return true;});
  if (ranked.length) return ranked.slice(0,2).map(pattern=>pattern.text);
  return [enoughOverlap
    ? 'No clear pattern stands out for these topics in this date range.'
    : 'There aren’t enough days with both answers to spot a pattern yet. Try a longer range or keep checking in.'];
}
