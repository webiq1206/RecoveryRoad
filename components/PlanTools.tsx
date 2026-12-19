import {useAppStore} from '../stores/useAppStore';
import React, {useState} from 'react';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSubscription } from '../providers/SubscriptionProvider';
import { useUser } from '../core/domains/useUser';
import { useJournal } from '../core/domains/useJournal';
import { formatRecoveryDate, parseRecoveryDate } from '../utils/recoveryDateFormat';
import { recoveryDays, type QuickEntry } from '../utils/previewRecovery';
import { getLocalDateKey } from '../utils/checkInDate';
import { dailyTip, patterns, stability, weekEntries } from '../utils/recoveryAccess';
import { PreviewButton, PreviewDateInput, previewStyles as ui } from './PreviewRecoveryUI';

export function PlanLink({label='Explore Premium'}:{label?:string}) {
  const router=useRouter();
  return <PreviewButton quiet label={label} onPress={()=>router.navigate('/subscription-plans')}/>;
}

export function Trackers() {
  const {isPremium}=useSubscription();
  const {profile,updateProfile}=useUser();
  const updateCentral=useAppStore.use.updateUserState();
  const [edit,setEdit]=useState<number|null>(null);
  const [name,setName]=useState(''),[date,setDate]=useState(''),[error,setError]=useState('');
  const habits=profile.addictions;
  const starts=profile.trackerStarts ?? {};
  const startFor=(habit:string)=>Object.hasOwn(starts,habit)?starts[habit]:profile.soberDate;
  const open=(i:number)=>{
    setName(habits[i] ?? '');
    const value=i===0 ? profile.soberDate : habits[i] ? startFor(habits[i]) : new Date().toISOString();
    setDate(value ? formatRecoveryDate(value,profile.dateFormat) : '');
    setEdit(i); setError('');
  };
  const save=()=>{
    if(edit===null || (edit>0 && !isPremium))return;
    const label=name.trim(), value=parseRecoveryDate(date,profile.dateFormat);
    if(!label || habits.some((h,i)=>i!==edit && h.toLowerCase()===label.toLowerCase()))return setError('Choose a unique tracker name.');
    if(!value)return setError('Choose a valid start date through today.');
    const next=[...habits];
    next[edit]=label;
    const dates={...starts};
    delete dates[habits[edit]];
    const updates={addictions:next,...(edit===0 ? {soberDate:value} : {trackerStarts:{...dates,[label]:value}})};
    updateProfile(updates);
    updateCentral(updates);
    setEdit(null);
  };
  return <View style={ui.card}>
    <Text style={ui.section}>My trackers</Text>
    {habits.map((habit,i)=>{
      const value=i===0 ? profile.soberDate : startFor(habit);
      const days=recoveryDays(value);
      return <View key={habit} style={{gap:6}}>
        <Text style={ui.text}>{habit}{i===0 ? ' · Primary' : ''}</Text>
        {i===0||isPremium ? <PreviewButton quiet label={(days===null?'Set date':days+(days===1?' day':' days'))+' · Edit tracker'} onPress={()=>open(i)}/> :
          <Text style={ui.small}>Saved start date · {value ? formatRecoveryDate(value,profile.dateFormat) : 'Not set'}</Text>}
      </View>;
    })}
    {edit!==null && (isPremium || !edit) ? <>
      <TextInput style={ui.field} accessibilityLabel="Tracker name" placeholder="What are you tracking?" value={name} onChangeText={setName} maxLength={60}/>
      <PreviewDateInput value={date} onChange={setDate} format={profile.dateFormat}/>
      {!!error && <Text style={ui.error}>{error}</Text>}
      <PreviewButton label="Save tracker" onPress={save}/>
      <PreviewButton quiet label="Cancel" onPress={()=>setEdit(null)}/>
    </> : isPremium || !habits.length ? <PreviewButton quiet label="Add tracker" onPress={()=>open(habits.length)}/> :
      <PlanLink label="Track more habits with Premium"/>}
    {habits.length>1 && <Text style={ui.small}>Milestones and savings use your primary start date.</Text>}
  </View>;
}

export function DailyDirection({entries}:{entries:QuickEntry[]}) {
  const {isPremium,trialEnd}=useSubscription();
  const {profile,updateProfile}=useUser();
  const router=useRouter();
  const [editing,setEditing]=useState(false);
  const [goal,setGoal]=useState(profile.dailyGoal??'');
  const today=getLocalDateKey();
  const entry=entries.find(x=>x.day===today);
  const score=stability(entry);
  const daysLeft=trialEnd ? Math.ceil((Date.parse(trialEnd)-Date.now())/86400000) : 0;
  const tips=['Write down one reason to keep going.','Pick a time to reach out to a friend.','Make space for a short pause today.','Plan one small change for a hard hour.','Notice one thing that helped you yesterday.'];
  const repeated=weekEntries(entries,today).filter(e=>e.urge==='Strong').length>=2;
  return <View style={[ui.card,ui.mintCard]}>
    <Text style={ui.caption}>ONE STEP TODAY</Text>
    <Text style={ui.text}>{isPremium && entry ? dailyTip(entry) : tips[Math.floor(Date.parse(today)/86400000)%tips.length]}</Text>
    {score!==null && <>
      <Text style={ui.section}>Daily stability · {score}/100</Text>
      <Text style={ui.small}>Your mood, sleep, stress and urges each count equally. Skipped answers are left out. This reflection is not a medical assessment.</Text>
    </>}
    {isPremium && repeated && <Text style={ui.text}>You logged strong urges more than once in the last seven days. Consider making a plan with someone you trust.</Text>}
    {isPremium && entry?.urge==='Strong' && <PreviewButton quiet label="Open Urge Suppressor" onPress={()=>router.push({pathname:'/recovery-guide',params:{id:'urge'}})}/>}
    {editing ? <>
      <TextInput style={ui.field} placeholder="A small goal or routine" accessibilityLabel="Daily goal" value={goal} maxLength={180} onChangeText={setGoal}/>
      <PreviewButton label="Save daily goal" onPress={()=>{updateProfile({dailyGoal:goal.trim()});setEditing(false);}}/>
    </> : <>
      {!!profile.dailyGoal && <Text style={ui.text}>{profile.dailyGoal}</Text>}
      <PreviewButton quiet label={profile.dailyGoal?'Edit daily goal':'Set a daily goal'} onPress={()=>{setGoal(profile.dailyGoal??'');setEditing(true);}}/>
    </>}
    {isPremium && <PreviewButton quiet label="Plan goals and routines" onPress={()=>router.push('/preview-build')}/>}
    {daysLeft>0 && daysLeft<=2 && <PlanLink label={'Trial ends '+new Date(trialEnd!).toLocaleDateString()+' · Manage plan'}/>}
  </View>;
}

export function PersonalPatterns({entries}:{entries:QuickEntry[]}) {
  const {journal}=useJournal();
  const lines=patterns(entries,journal,getLocalDateKey());
  return <View style={[ui.card,ui.lavenderCard]}>
    <Text style={ui.section}>Your patterns</Text>
    {lines.map(line=><Text key={line} style={ui.text}>{line}</Text>)}
    {!lines.length&&<Text style={ui.text}>Add more check-ins or journal moods to see patterns. Comparisons need at least three answers.</Text>}
    <Text style={ui.small}>Based on saved check-ins and mood ratings. Patterns describe what happened together and don’t predict a slip. Journal text stays private.</Text>
  </View>;
}
