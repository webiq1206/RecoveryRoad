import { useSubscription } from '../providers/SubscriptionProvider';
import { PlanLink } from '../components/PlanTools';
import React,{ useCallback,useEffect,useRef,useState } from 'react';
import { Alert, Linking, Text, TextInput, View } from 'react-native';
import AsyncStorage from '../core/persistence/privateStorage';
import { Redirect,useFocusEffect,useLocalSearchParams,useRouter } from 'expo-router';
import { newYouChildPage, newYouSaveAction, newYouWhiteAction, supportTones } from '../constants/fieldGuideToolTones';
import { GuideRow, GuideScreen, Panel, useFieldDesign, whiteGuideSurface } from '../components/FieldGuideUI';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { exercises, milestones, milestoneLabel, milestoneTargetDays, workbook, type ExerciseId } from '../constants/fieldGuide';
import { ArticleOpener, FullDayLibrary, GroupArticles, Library, MilestoneReading, Reading, Topic } from '../components/FieldGuideReading';
import { MilestoneBadge } from '../components/MilestoneCelebration';
import { ProgressSavings } from '../components/ProgressSavings';
import { useUser } from '../core/domains/useUser';
import { recoveryDays } from '../utils/previewRecovery';
import { registerAccountDeletionResetHandler } from '../core/accountDeletionReset';
import { MyWhyShortcut } from '../components/MyWhy';
import { reviewPalette as p } from '../constants/reviewPalette';

const key=(id:string)=>'rr_field_guide_v1:'+id;
registerAccountDeletionResetHandler(async()=>{ await AsyncStorage.multiRemove([...Object.keys(exercises),'last-workbook'].map(key)); });
const openSystem=(url:string)=>void Linking.openURL(url).catch(()=>Alert.alert('Open your phone or messaging app to continue.'));
const go=(router:ReturnType<typeof useRouter>,id:string)=>router.push({pathname:'/recovery-guide',params:{id}});

// Match the active Field Guide design while keeping the lighter reading cards legible.
export const milestonePalettes = {
  coast:    { page:'#E4F5F6', detailPage:'#E4F5F6', card:'#A9D8DB', reading:'#DDF2F3', edge:'#5D9C9F', ink:'#173C42', action:'#197277', actionInk:'#FFFFFF' },
  night:    { page:'#183442', detailPage:'#183442', card:'#1B4050', reading:'#2A5666', edge:'#6598A7', ink:'#F1FCFF', action:'#195263', actionInk:'#FFFFFF' },
  violet:   { page:'#342B50', detailPage:'#342B50', card:'#493D72', reading:'#605286', edge:'#9D8CC8', ink:'#FCF8FF', action:'#493D7C', actionInk:'#FFFFFF' },
  original: { page:'#F1F8FE', detailPage:'#F1F8FE', card:'#D0E6F6', reading:'#F3F9FF', edge:'#7997C1', ink:'#192F48', action:'#284BB4', actionInk:'#FFFFFF' },
} as const;
function useMilestonePalette(){
  const palette=milestonePalettes[useFieldDesign()];
  return {
    ...palette,
    listSurface:{backgroundColor:palette.card,borderColor:palette.edge},
    readingSurface:{backgroundColor:palette.reading,borderColor:palette.edge},
    whiteRow:{backgroundColor:'#FFFFFF',borderColor:palette.edge},
    detailSurface:{backgroundColor:'#FFFFFF',borderColor:palette.edge},
    actionSurface:{backgroundColor:palette.action,borderColor:palette.edge,textColor:palette.actionInk},
    textStyle:{color:palette.ink},
  };
}
function MilestonesPage() {
  const router=useRouter(),{profile}=useUser(),colors=useMilestonePalette();
  const [all,setAll]=useState(false);
  const days=recoveryDays(profile.soberDate);
  const target = (m: typeof milestones[number]) => milestoneTargetDays(m, profile.soberDate);
  const next=days===null?undefined:milestones.find(x=>target(x)>days);
  const previous=days===null?undefined:milestones.filter(x=>target(x)<=days).at(-1);
  const remaining=next&&days!==null?target(next)-days:0;
  return <GuideScreen pageColor={colors.page} title="Milestones" kicker="YOUR TRACKER" subtitle={days===null?'Set a start date when you’re ready. You can still read every guide.':days+' '+(days===1?'full day':'full days')+' from your tracker start date.'}>
    {next&&<Panel surface={colors.listSurface} testID="fg-milestones-upcoming"><Text testID="fg-milestone-countdown" style={[ui.caption,{fontSize:16},colors.textStyle]}>COMING UP · {remaining} {remaining===1?'DAY':'DAYS'} TO GO</Text><GuideRow surface={colors.whiteRow} title={milestoneLabel(next,target(next))} textColor={p.ink} openTextColor="#383568" detail="Open the reflection" onPress={()=>go(router,'day-'+next.days)}/></Panel>}
    {previous&&<Panel surface={colors.listSurface} testID="fg-milestones-recent"><Text style={[ui.caption,colors.textStyle]}>MOST RECENTLY REACHED</Text><GuideRow surface={colors.whiteRow} textColor={p.ink} openTextColor="#383568" title={milestoneLabel(previous,target(previous))} leading={<MilestoneBadge milestone={previous}/>} onPress={()=>go(router,'day-'+previous.days)}/></Panel>}
    {days===0&&<Panel surface={colors.readingSurface}><Text style={[ui.text,colors.textStyle]}>Today is your starting day. One full tracker day is counted after your start date.</Text></Panel>}
    {days===null&&<GuideRow surface={colors.readingSurface} textColor={colors.ink} openTextColor="#383568" title="Set a start date in Tracker" onPress={()=>router.push('/(tabs)/(home)/today-hub')}/>}
    <PreviewButton quiet surface={{...colors.listSurface,textColor:colors.ink}} label={all?'Hide other milestones':'See other milestones'} onPress={()=>setAll(v=>!v)} testID="fg-show-all-milestones"/>
    {all&&<View testID="fg-other-milestones" style={{gap:8}}>{milestones.filter(m=>m.days!==next?.days&&m.days!==previous?.days).map(m=><GuideRow surface={colors.whiteRow} textColor={p.ink} openTextColor="#383568" key={m.days} title={milestoneLabel(m,target(m))} detail={days!==null&&days>=target(m)?'Reached':undefined} leading={days!==null&&days>=target(m)?<MilestoneBadge milestone={m}/>:undefined} testID={'fg-day-'+m.days} onPress={()=>go(router,'day-'+m.days)}/>)}</View>}
    <Text style={[ui.small,colors.textStyle]}>Milestones mark time, not when symptoms should start or end. Logging a slip here does not change the tracker date.</Text>
  </GuideScreen>;
}
function Milestone({day}:{day:number}) {
  const router=useRouter(),colors=useMilestonePalette();
  const {profile}=useUser();
  const m=milestones.find(x=>x.days===day);
  if(!m)return <GuideScreen pageColor={colors.page} title="Milestones"><GuideRow surface={colors.readingSurface} textColor={colors.ink} openTextColor="#383568" title="See milestone guides" onPress={()=>go(router,'milestones')}/></GuideScreen>;
  return <GuideScreen pageColor={colors.detailPage} title={(m.months || m.days===90 || m.days===180) ? milestoneLabel(m,milestoneTargetDays(m,profile.soberDate)) : m.title} kicker={m.months ? 'MILESTONE' : 'DAY '+m.days} subtitle={m.body}>
    <Panel surface={colors.listSurface}><Text style={[ui.caption,colors.textStyle]}>ONE QUESTION</Text><Text style={[ui.section,colors.textStyle]}>{m.prompt}</Text></Panel>
    <PreviewButton testID="fg-milestone-action" surface={colors.actionSurface} label={m.action} onPress={()=>{
      if(m.route==='/new-journal')router.push({pathname:'/new-journal',params:{prompt:m.prompt}});
      else if(m.route.startsWith('/'))router.push(m.route as '/quick-check-in');
      else go(router,m.route);
    }}/>
    <View testID="fg-milestone-reading" style={{gap:12}}>
      <MilestoneReading day={m.days} surface={colors.detailSurface} textColor={p.ink}/>
      <Panel surface={colors.detailSurface}><Text style={[ui.small,{color:p.ink}]}>Recovery timelines vary. Use this as a reflection, not medical advice.</Text></Panel>
    </View>
  </GuideScreen>;
}
function Exercise({id,supportPalette=false}:{id:ExerciseId;supportPalette?:boolean}) {
  const e=exercises[id],router=useRouter();
  const {isPremium}=useSubscription();
  const newYou = workbook.includes(id) || id==='future-self';
  const [text,setText]=useState(''),[ready,setReady]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const pending=useRef(false);
  useEffect(()=>{let active=true;setReady(false);setSaved(false);setError('');setText('');
    AsyncStorage.getItem(key(id)).then(value=>{if(active){setText(id==='values'&&value?.trim()==='dddhjbb hi k'?'':value??'');setReady(true);}}).catch(()=>{if(active)setError('Could not open this note. Go back and try again.');});
    return()=>{active=false;};
  },[id]);
  if(newYou && !isPremium && id!==workbook[0])return <GuideScreen title={e.title} kicker="THE NEW YOU">
    <Panel>{!!text&&<><Text style={ui.caption}>YOUR SAVED NOTE</Text><Text selectable style={ui.text}>{text}</Text></>}
      <Text style={ui.text}>The first topic is free. Premium includes every guided exercise.</Text><PlanLink/></Panel></GuideScreen>;
  const save=async()=>{
    if(!ready||pending.current||!text.trim())return;
    pending.current=true;setBusy(true);setError('');
    try{await AsyncStorage.setItem(key(id),text.trim());if(workbook.includes(id))await AsyncStorage.setItem(key('last-workbook'),id);setSaved(true);}
    catch{setError('Could not save this note. Your text is still here.');}
    finally{pending.current=false;setBusy(false);}
  };
  return <GuideScreen toolTone={newYou?'newYou':supportPalette?'support':undefined} pageColor={newYou?newYouChildPage:undefined} title={e.title} kicker={newYou?'THE NEW YOU':'ONE SMALL STEP'} subtitle={e.intro} compact>
    {newYou&&<Panel testID="fg-new-you-prompt" surface={{...newYouWhiteAction,backgroundColor:'#F5FAFA'}}><Text style={[ui.section,{color:'#4E686A'}]}>{e.prompt}</Text></Panel>}
    <View testID={newYou?'fg-new-you-action':undefined} style={newYou?[ui.card,newYouWhiteAction]:undefined}>
    {!newYou&&<Text style={[ui.section,supportPalette&&{color:"#193047"}]}>{e.prompt}</Text>}
    <TextInput accessibilityLabel="Your private note" testID="fg-note"
      multiline editable={ready&&!busy} value={text} onChangeText={v=>{setText(v);setSaved(false);}} maxLength={600}
      style={[ui.field,{minHeight:82,textAlignVertical:'top',backgroundColor:supportPalette||newYou?"#FFFFFF":p.paper},supportPalette&&{color:"#193047",borderColor:"#A6BFD7"},newYou&&{color:"#000000"}]} placeholder="Write a short note" placeholderTextColor={newYou?"#000000":p.secondary}/>
    {!!error&&<Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
    <PreviewButton surface={newYou?{...newYouSaveAction,textColor:"#000000"}:undefined} label={busy?'Saving…':saved?'Note saved':'Save private note'} disabled={!ready||busy||!text.trim()||saved} onPress={()=>void save()} testID="fg-save-note"/>
    <Text accessibilityLiveRegion="polite" style={[ui.small,supportPalette&&{color:"#34485F"},newYou&&{color:"#000000"}]}>{saved?'Saved on this device. Nothing was sent.':'Optional. Stays on this device.'}</Text>
    {saved&&<PreviewButton quiet surface={newYou?{...newYouWhiteAction,textColor:"#000000"}:undefined} label="Done" onPress={()=>router.canGoBack()?router.back():workbook.includes(id)?go(router,'workbook'):router.replace('/preview-guided-exercises')}/>}
    </View>


  </GuideScreen>;
}
function Collection() {
  const {isPremium}=useSubscription();
  const router=useRouter();
  const [resume,setResume]=useState<ExerciseId|null>(null);
  useFocusEffect(useCallback(()=>{let active=true;
    void AsyncStorage.getItem(key('last-workbook')).then(v=>{if(active)setResume(workbook.includes(v as ExerciseId)?v as ExerciseId:null);}).catch(()=>{});
    return()=>{ active=false; };
  },[]));
  return <GuideScreen backdrop="new-you" toolTone="newYou" title="The New You" kicker="WHO YOU’RE BECOMING" subtitle="Topics to explore at your pace. Skip or return any time.">
    {resume&&<Text style={ui.small}>Last opened: {exercises[resume].title}</Text>}
    <View style={{gap:8}}>{workbook.map(id=><GuideRow surface={whiteGuideSurface} key={id} title={exercises[id].title} detail={!isPremium&&id!==workbook[0]?"Premium":undefined} onPress={()=>go(router,id)}/>)}</View>
    <GuideRow surface={whiteGuideSurface} title="Think ahead" detail={isPremium?undefined:"Premium"} onPress={()=>go(router,'future-self')}/>
    <GuideRow surface={whiteGuideSurface} title="Habits, routines and goals" detail={isPremium?"Your personal plan":"Premium"} onPress={()=>router.push('/preview-build')}/>
    <GuideRow surface={whiteGuideSurface} title="Time and Money" onPress={()=>go(router,'estimates')}/>
    <GroupArticles group="identity" surfaces={[whiteGuideSurface]}/>
  </GuideScreen>;
}
function FutureEstimate() {
  const {profile}=useUser();
  const [days,setDays]=useState(30);
  return <GuideScreen toolTone="newYou" pageColor={newYouChildPage} title="Time and Money Calculator" kicker="OPTIONAL ESTIMATE" subtitle="See how your daily estimates add up over time." compact>
    <Text style={ui.section}>Choose a time period</Text>
    <View style={ui.row}>{[30,90,365].map(d=><PreviewButton key={d} whiteChoice selected={d===days} surface={d===days?{backgroundColor:'#D8F0F2',borderColor:'#96C2C6',textColor:'#174B52'}:undefined} label={d+' days'} onPress={()=>setDays(d)}/>)}</View>
    <ProgressSavings days={days} projection newYouTone/>
    <Text style={ui.small}>This is an estimate, not a balance or a promise. Your daily figures stay on this device.</Text>
  </GuideScreen>;
}
function Ongoing() {
  const router=useRouter();
  return <GuideScreen toolTone="support" title="Find ongoing support" kicker="SUPPORT" subtitle="Private doesn’t have to mean alone. Choose the kind of help that fits.">
    <Panel testID="fg-professional-support" surface={{backgroundColor:supportTones.professional,borderColor:supportTones.border}}>
      <Text style={[ui.section,{color:'#192F48'}]}>Find professional support</Text>
      <Text style={[ui.text,{color:'#34485F'}]}>For U.S. treatment referral, you can call SAMHSA at 1-800-662-4357. For immediate danger use local emergency services.</Text>
      <PreviewButton quiet label="Call SAMHSA" testID="fg-call-samhsa" surface={{backgroundColor:'#EFF7FD',borderColor:'#A9C2D8',textColor:'#193D61'}} onPress={()=>openSystem('tel:18006624357')}/>
    </Panel>
    <Text accessibilityRole="header" style={[ui.section,{color:"#192F48"}]}>Meetings and personal support</Text>
    <GroupArticles group="connections" supportPalette surfaces={[whiteGuideSurface]}/>
    <GuideRow surface={whiteGuideSurface} title="Plan a conversation" onPress={()=>router.push({pathname:'/recovery-guide',params:{id:'ask-support',palette:'support'}})}/>

  </GuideScreen>;
}
function WhatNow({stumble}:{stumble:boolean}) {
  const router=useRouter();
  return <GuideScreen backdrop={stumble?undefined:'urge'} toolTone={stumble?undefined:'urge'} title={stumble?'After a slip':'Urge Suppressor'} kicker="WHAT NOW?" subtitle={stumble?'One hard moment doesn’t erase the work you’ve done.':'An urge is a feeling, not an instruction. You don’t need to log anything to use a tool.'}>
    {stumble?<><Panel tone="mint"><Text style={ui.section}>Start with safety</Text><Text style={ui.text}>Get appropriate help if you’re worried about your safety or health. When you feel ready, notice what happened just before and pick one step you can take now.</Text></Panel>
      <GuideRow title="Choose my next step" onPress={()=>go(router,'trigger')}/><GroupArticles group="stumble"/>
    </>:<><MyWhyShortcut from="urge"/><GuideRow surface={whiteGuideSurface} title="Breathe" onPress={()=>router.push('/tools/breathing')}/>
      <GuideRow surface={whiteGuideSurface} title="Try an urge timer" onPress={()=>router.push('/tools/urge-timer')}/>
      <GuideRow surface={whiteGuideSurface} title="Plan for a hard hour" onPress={()=>go(router,'hard-hour')}/>
      <GuideRow surface={whiteGuideSurface} title="Contact someone you trust" onPress={()=>router.push('/preview-trusted-contacts')}/>
      <GroupArticles group="urges" surfaces={[whiteGuideSurface]}/>
    </>}
    {stumble&&<GuideRow title="Urgent help" onPress={()=>router.push('/crisis-mode')}/>}
  </GuideScreen>;
}
function EstimateEntry(){const router=useRouter();return <GuideRow surface={whiteGuideSurface} title="Time and Money Calculator" detail="Estimate time and money from numbers you enter" onPress={()=>go(router,'future-estimate')}/>;}
export default function FieldGuide() {
  const {id='milestones',palette}=useLocalSearchParams<{id?:string;palette?:string}>();
  const guidePalette=palette==='guides';
  if(id==='milestones')return <MilestonesPage/>;
  if(/^day-\d+$/.test(id))return <Milestone day={Number(id.slice(4))}/>;
  if(Object.hasOwn(exercises,id))return <Exercise key={id} id={id as ExerciseId} supportPalette={palette==='support'}/>;
  if(id==='workbook')return <Collection/>;
  if(id==='four-pillars'||id.startsWith('pillar:'))return <Redirect href="/(tabs)/today"/>;
  if(id==='exercises')return <Redirect href="/preview-guided-exercises"/>;
  if(id==='ongoing')return <Ongoing/>;
  if(id==='future-estimate')return <FutureEstimate/>;
  if(id==='urge'||id==='stumble')return <WhatNow stumble={id==='stumble'}/>;
  if(id==='goal-plans'||id==='library')return <Library/>;
  if(id==='day-library')return <FullDayLibrary guidePalette={guidePalette}/>;
  if(id.startsWith('topic:'))return <Topic group={id.slice(6)}/>;
  if(id.startsWith('read:'))return <Reading slug={id.slice(5)} guidePalette={guidePalette} supportPalette={palette==='support'}/>;
  if(id==='reading-privacy')return <GuideScreen title="How We Publish" kicker="SETTINGS" subtitle="Your personal entries stay on this device. You choose whether to share anything."><GroupArticles group="privacy"/></GuideScreen>;
  if(id==='contact')return <GuideScreen title="Contact RecoveryRoad" kicker="SETTINGS" subtitle="Product help only. This inbox is not monitored for emergencies."><Panel tone="ice"><Text style={ui.text}>Email support@recoveryroad.app. Your email app opens, and you choose what to send. Avoid sharing private recovery details.</Text><PreviewButton label="Open email" onPress={()=>openSystem('mailto:support@recoveryroad.app')}/></Panel></GuideScreen>;
  if(id==='estimates')return <GuideScreen toolTone="newYou" pageColor={newYouChildPage} title="Time and Money" subtitle="Estimate time and money from your own numbers, or read how to use the calculator.">
    <EstimateEntry/><ArticleOpener surface={whiteGuideSurface} slug="blog/recovery-calculator-how-to-use-honestly"/>
  </GuideScreen>;
  if(id==='help')return <Redirect href="/settings"/>;
  if(id==='safety')return <GuideScreen title="Urgent help" kicker="IMMEDIATE SUPPORT" subtitle="RecoveryRoad is not monitored and does not assess your safety.">
    <Panel tone="violet"><Text style={ui.section}>United States</Text><PreviewButton label="Call 988" onPress={()=>openSystem('tel:988')}/><PreviewButton quiet label="Text 988" onPress={()=>openSystem('sms:988')}/><PreviewButton quiet label="Call 911 for immediate danger" onPress={()=>openSystem('tel:911')}/></Panel>
    <Panel><Text style={ui.section}>Outside the United States</Text><Text style={ui.text}>In immediate danger, use your local emergency number.</Text></Panel>
    <GroupArticles group="urgent"/>
  </GuideScreen>;
  return <GuideScreen title="Guide not found"><Text style={ui.text}>Go back to the previous screen.</Text></GuideScreen>;
}
