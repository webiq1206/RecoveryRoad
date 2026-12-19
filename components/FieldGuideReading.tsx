import { useSubscription } from '../providers/SubscriptionProvider';
import {PlanLink} from './PlanTools';
import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GuideRow, GuideScreen, Panel, whiteGuideSurface } from './FieldGuideUI';
import { PreviewButton, previewStyles as ui } from './PreviewRecoveryUI';
import { newYouChildPage } from '../constants/fieldGuideToolTones';
import { milestones } from '../constants/fieldGuide';
import content from '../constants/fieldGuideContent.json';

type Article = {title:string; group:string; blocks:string[][]};
export const fieldArticles: Record<string,Article> = content;
export const groups: Record<string,{title:string;detail:string}> = {
  alcohol:{title:'Alcohol',detail:'Early recovery, drinking triggers and alcohol-free routines.'},
  nicotine:{title:'Nicotine and vaping',detail:'Cravings, quitting and building a new routine.'},
  drugs:{title:'Drug recovery',detail:'Information on substances, professional care and support.'},
  gambling:{title:'Gambling',detail:'Triggers, boundaries, self-exclusion and finances.'},
  gaming:{title:'Gaming and screen habits',detail:'Boundaries, family agreements and other ways to spend time.'},
  sexual:{title:'Pornography-related habits',detail:'Shame, relationships, boundaries and habit change.'},
  food:{title:'Food and emotional eating',detail:'Understand patterns without restricting essential nourishment.'},
  wellbeing:{title:'Well-being',detail:'Sleep, movement and steadier routines.'},
  reference:{title:'Recovery terms and research',detail:'Plain-language definitions and published statistics.'},
};
// Leave safety, support, milestone and privacy resources open from every entry point.
const starterSlugs = new Set(['start','blog/why-you-sleep-badly-first-30-days-sober','glossary']);
for (const group of [...Object.keys(groups),'identity']) {
  const starter=Object.keys(fieldArticles).find(slug=>fieldArticles[slug].group===group);
  if (starter) starterSlugs.add(starter);
}
function premiumReading(slug:string) {
  const article=fieldArticles[slug];
  if(!article || starterSlugs.has(slug))return false;
  if(/withdrawal|overdose|helpline|crisis|emergency|suicide|safety|medical-help|find-help|harm-reduction/.test(slug))return false;
  if(/^day\/\d+$/.test(slug))return Number(slug.slice(4))>7&&!milestones.some(m=>m.days===Number(slug.slice(4)));
  if(slug.startsWith('day/milestone/'))return slug!=='day/milestone/week-1';
  return Object.hasOwn(groups,article.group)||article.group==='identity';
}
const route=(r:ReturnType<typeof useRouter>,id:string,palette?:'guides'|'support')=>r.push({pathname:'/recovery-guide',params:{id,...(palette?{palette}:{})}});
export const articleId=(slug:string)=>'read:'+slug.replace(/^\/+|\/+$/g,'');
export function ArticleOpener({slug,title,detail,surface,guidePalette=false,supportPalette=false}: {slug:string;title?:string;detail?:string;surface?:React.ComponentProps<typeof GuideRow>['surface'];guidePalette?:boolean;supportPalette?:boolean}) {
  const router=useRouter(), normalized=slug.replace(/^\/+|\/+$/g,'');
  const a=fieldArticles[normalized];
  const {isPremium}=useSubscription();
  return a?<GuideRow surface={surface} title={title??a.title} detail={!isPremium&&premiumReading(normalized)?'Premium':detail} testID={'fg-open-'+normalized.replaceAll('/','-')} onPress={()=>route(router,articleId(normalized),supportPalette?'support':guidePalette?'guides':undefined)}/>:null;
}
export function GroupArticles({group,except=[],surfaces,supportPalette=false}: {group:string;except?:string[];supportPalette?:boolean;surfaces?:NonNullable<React.ComponentProps<typeof GuideRow>['surface']>[]}) {
  const list=Object.entries(fieldArticles).filter(([slug,a])=>a.group===group&&!except.includes(slug));
  return <>{list.map(([slug],i)=><ArticleOpener key={slug} slug={slug} supportPalette={supportPalette} surface={surfaces?.[i%surfaces.length]}/>)}</>;
}
export function Library() {
  const router=useRouter();
  return <GuideScreen backdrop="guides" toolTone="guides" title="Recovery Guides" subtitle="Choose a topic to read. Your entries and recovery goals aren’t shared with a website.">
    <ArticleOpener guidePalette slug="start" title="Starting Recovery" surface={whiteGuideSurface} detail="A practical guide for your first seven days."/>
    <ArticleOpener guidePalette slug="blog/why-you-sleep-badly-first-30-days-sober" surface={whiteGuideSurface} detail="Why early sobriety can affect sleep, and what may help."/>
    {Object.entries(groups).map(([id,g])=><GuideRow key={id} title={g.title} detail={g.detail} surface={whiteGuideSurface} onPress={()=>route(router,'topic:'+id,'guides')}/>)}
    <GuideRow surface={whiteGuideSurface} testID="fg-365-guide" title="365 Day Recovery Guide" detail="Daily readings and period guides" onPress={()=>route(router,'day-library','guides')}/>
  </GuideScreen>;
}
export function Topic({group}:{group:string}) {
  const g=groups[group]; const [q,setQ]=useState('');
  const all=Object.entries(fieldArticles).filter(([,a])=>a.group===group);
  const canFilter=group!=='alcohol' && all.length>=8;
  const filtered=useMemo(()=>canFilter ? all.filter(([,a])=>a.title.toLowerCase().includes(q.trim().toLowerCase())) : all,[group,q,canFilter]);
  if(!g)return <GuideScreen title="Topic not found"><Text style={ui.text}>Use Back to return to the guides.</Text></GuideScreen>;
  return <GuideScreen toolTone="guides" title={g.title} subtitle={g.detail}>
    {group==='food'&&<Panel tone="mint"><Text style={ui.text}>This is general information, not a diet plan. Seek qualified support if eating feels distressing or unsafe.</Text></Panel>}
    {canFilter&&<TextInput accessibilityLabel="Filter guide titles" value={q} onChangeText={setQ} placeholder="Filter guide titles" style={[ui.field,{minHeight:48}]} />}
    {filtered.map(([slug])=><ArticleOpener key={slug} slug={slug} guidePalette surface={whiteGuideSurface}/>)}
    {!filtered.length&&<Text accessibilityLiveRegion="polite" style={ui.text}>No guides match that title.</Text>}
  </GuideScreen>;
}
export function ArticleBlocks({slug,white=false,surface,textColor}: {slug:string;white?:boolean;surface?:typeof whiteGuideSurface;textColor?:string}) {
  const a=fieldArticles[slug];
  const sections: {title?:string; blocks:string[][]}[]=[];
  for(const block of a?.blocks??[]){
    if(block[0]==='heading')sections.push({title:block[1],blocks:[]});
    else {if(!sections.length)sections.push({blocks:[]});sections.at(-1)!.blocks.push(block);}
  }
  return <>{sections.map(({title,blocks},i)=>(
    <Panel key={i} tone={title==='Key takeaways'?'mint':'paper'} surface={surface??(white?whiteGuideSurface:undefined)}>
      {title&&<Text accessibilityRole="header" style={[ui.section,white&&{color:"#000000"},textColor&&{color:textColor}]}>{title}</Text>}
      {blocks.map(([kind,value],j)=>kind==='question'?<Text key={j} accessibilityRole="header" style={[ui.section,{fontSize:17,lineHeight:24,marginTop:8},white&&{color:"#000000"},textColor&&{color:textColor}]}>{value}</Text>:<Text key={j} style={[ui.text,{fontSize:17,lineHeight:26},white&&{color:"#000000"},textColor&&{color:textColor}]}>{kind==='list'?'• ':''}{value}</Text>)}
    </Panel>
  ))}</>;
}
export function Reading({slug,guidePalette=false,supportPalette=false}: {slug:string;guidePalette?:boolean;supportPalette?:boolean}) {
  const a=fieldArticles[slug];
  const {isPremium}=useSubscription();
  if(!isPremium&&premiumReading(slug))return <GuideScreen title={a.title}><Panel>
    <Text style={ui.text}>Premium includes the full guide library. You can read the introductory guides for free.</Text>
    <PlanLink/><ArticleOpener slug="start" title="Starting Recovery"/>
  </Panel></GuideScreen>;
  const health=!!a&&(['alcohol','drugs','nicotine','urgent','food','history'].includes(a.group));
  if(slug==='glossary')return <Glossary guidePalette={guidePalette}/>;
  const isJournalPrompts=slug==='blog/recovery-journal-prompts-that-help';
  const newYou=a?.group==='identity'||slug==='blog/recovery-calculator-how-to-use-honestly';
  return <GuideScreen toolTone={newYou?'newYou':isJournalPrompts?'journal':supportPalette?'support':guidePalette?'guides':undefined} pageColor={newYou?newYouChildPage:undefined} title={a?.title??'Guide not found'} kicker="RECOVERYROAD READING">
    {health&&<Panel tone="ice"><Text style={ui.small}>General education, not personal medical advice. For an immediate emergency, use local emergency services.</Text></Panel>}
    {a?<ArticleBlocks slug={slug} white={newYou||supportPalette||guidePalette||isJournalPrompts}/>:<Text style={ui.text}>Use Back to return to the guides.</Text>}
  </GuideScreen>;
}
const glossarySurface={backgroundColor:'#FCFEFF',borderColor:'#B9CDDB'};
const glossaryInk={color:'#192E46'};
function Glossary({guidePalette}:{guidePalette:boolean}){
  const [q,setQ]=useState(''),[letter,setLetter]=useState('A');
  const pairs:{name:string; paragraphs:string[]}[]=[];
  for(const [kind,value] of fieldArticles.glossary?.blocks??[]){
    if(kind==='heading')pairs.push({name:value,paragraphs:[]});
    else if(pairs.length)pairs.at(-1)!.paragraphs.push(value);
  }
  const terms=pairs.filter(x=>x.paragraphs.length>0);
  const letters=[...new Set(terms.map(x=>x.name[0].toUpperCase()))].sort();
  const filtered=terms.filter(x=>q.trim()?x.name.toLowerCase().includes(q.trim().toLowerCase()):x.name[0].toUpperCase()===letter);
  return <GuideScreen toolTone={guidePalette?'guides':undefined} title="Recovery Glossary" subtitle="Look up a word or choose a letter.">
    <TextInput accessibilityLabel="Find a recovery term" value={q} onChangeText={setQ} style={[ui.field,glossarySurface,glossaryInk]} placeholder="Find a term" placeholderTextColor="#455A71"/>
    {!q.trim()&&<View style={ui.row}>{letters.map(x=><PreviewButton key={x} label={x} quiet selected={x===letter} surface={{...glossarySurface,textColor:glossaryInk.color,borderColor:x===letter?'#577A96':glossarySurface.borderColor}} onPress={()=>setLetter(x)}/>)}</View>}
    {filtered.map(({name,paragraphs})=><Panel key={name} testID="fg-glossary-term" surface={glossarySurface}><Text accessibilityRole="header" style={[ui.section,glossaryInk]}>{name}</Text>{paragraphs.map((v,i)=><Text key={i} style={[ui.text,glossaryInk]}>{v}</Text>)}</Panel>)}
    {!filtered.length&&<Text accessibilityLiveRegion="polite" style={ui.text}>No terms found.</Text>}
  </GuideScreen>;
}
const phase:[string,number,string][]=[['week-1',7,'Week 1'],['week-2',14,'Week 2'],['month-1',30,'Month 1'],['month-2',60,'Month 2'],['month-3',90,'Month 3'],['month-6',180,'Month 6'],['month-9',270,'Month 9'],['year-1',365,'Year 1'],['year-2',730,'Approaching Year 2']];
export function MilestoneReading({day,surface,textColor}:{day:number;surface?:typeof whiteGuideSurface;textColor?:string}){
  const s='day/'+day;
  return <ArticleBlocks slug={s} surface={surface} textColor={textColor}/>;
}
export function FullDayLibrary({guidePalette=false}:{guidePalette?:boolean}){
  const router=useRouter();
  const [input,setInput]=useState('1'),[day,setDay]=useState(1);
  const slug='day/'+day;
  const count=Object.keys(fieldArticles).filter(x=>/^day\/\d+$/.test(x)).length;
  const valid=/^\d{1,3}$/.test(input)&&+input>=1&&+input<=365;
  return <GuideScreen toolTone={guidePalette?'guides':undefined} title="365 Day Recovery Guide" subtitle={count===365?'Choose any day in the first year.':'Browse the bundled daily guides.'}>
    {count>20&&<Panel tone="ice">
      <Text style={ui.text}>Day 1 to 365</Text>
      <TextInput accessibilityLabel="Day number, 1 to 365" style={ui.field} keyboardType="number-pad" maxLength={3} value={input} onChangeText={setInput}/>
      <PreviewButton label="Find day" disabled={!valid} onPress={()=>setDay(+input)}/>
      {fieldArticles[slug]?<GuideRow title={fieldArticles[slug].title} testID="fg-selected-day" onPress={()=>route(router,milestones.some(m=>m.days===day)?'day-'+day:articleId(slug),guidePalette?'guides':undefined)}/>:<Text style={ui.small}>This day isn’t included in the preview.</Text>}
    </Panel>}
    {count<=20&&Object.keys(fieldArticles).filter(x=>/^day\/\d+$/.test(x)).sort((a,b)=>+a.split('/')[1]-+b.split('/')[1]).map(s=><ArticleOpener slug={s} key={s} guidePalette={guidePalette}/>)}
    <Text accessibilityRole="header" style={ui.section}>Period guides</Text>
    {phase.map(([id,,title])=><ArticleOpener key={id} guidePalette={guidePalette} slug={'day/milestone/'+id} title={title}/>)}
  </GuideScreen>;
}
