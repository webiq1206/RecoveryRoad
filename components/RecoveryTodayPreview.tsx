import {Trackers} from './PlanTools';
import { useFieldTabBackground } from './FieldGuideUI';
import React, { useEffect, useState } from 'react';
import { trackerUrgeGradientEnd } from '../constants/fieldGuideToolTones';
import { LinearGradient } from 'expo-linear-gradient';
import { FieldGuideTabHeader } from './FieldGuideTabHeader';
import { RecoveryArt } from './RecoveryArt';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarDays, Sparkles, Waves } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '../core/domains/useUser';
import { milestones as MILESTONE_DATA, milestoneTargetDays } from '../constants/fieldGuide';
import { ScreenScrollView } from './ScreenScrollView';
import { PreviewButton, PreviewDateInput, previewStyles as ui } from './PreviewRecoveryUI';
import { recoveryDays } from '../utils/previewRecovery';
import { addDaysToDateKey, getGuidanceDateKey, getLocalDateKey } from '../utils/checkInDate';
import { formatRecoveryDate, parseRecoveryDate } from '../utils/recoveryDateFormat';
import { usePledges } from '../core/domains/usePledges';
import { useQuickCheckInStore } from '../stores/useQuickCheckInStore';
import { activityStreak } from '../utils/activityStreak';
import { useAppStore } from '../stores/useAppStore';
import { reviewPalette as ink } from '../constants/reviewPalette';

export function RecoveryTodayPreview() {
  const router = useRouter();
  const tabBackground=useFieldTabBackground();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUser();
  const updateCentral = useAppStore.use.updateUserState();
  const [now, setNow] = useState(() => new Date());
  const [editing, setEditing] = useState(false);
  const [dateInput, setDateInput] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(interval);
  }, []);
  const { pledges } = usePledges();
  const { entries, load } = useQuickCheckInStore();
  useEffect(() => { void load().catch(() => {}); }, [load]);
  const pledgeStreak = activityStreak(pledges.filter(pledge => pledge.completed).map(pledge => pledge.date), getGuidanceDateKey(now), addDaysToDateKey);
  const checkInStreak = activityStreak(entries.map(entry => entry.day), getLocalDateKey(now), addDaysToDateKey);
  const days = recoveryDays(profile.soberDate, now);
  const targets = MILESTONE_DATA.map(m=>({...m, target: milestoneTargetDays(m, profile.soberDate)}));
  const next = days === null ? undefined : targets.find(x=>x.target > days);
  const nextDate = next && days !== null
    ? formatRecoveryDate(addDaysToDateKey(getLocalDateKey(now), next.target - days), profile.dateFormat)
    : '';
  const achieved = days === null ? undefined : targets.filter(x=>x.target <= days).at(-1);
  const alcohol = profile.addictions.length === 1 && profile.addictions[0] === 'Alcohol';
  const milestoneStart = achieved?.target ?? 0;
  const milestonePct = days === null || !next ? 0 : Math.max(0, Math.min(100, Math.round((days - milestoneStart) / (next.target - milestoneStart) * 100)));
  function updateDate() {
    const soberDate = parseRecoveryDate(dateInput, profile.dateFormat);
    if (!soberDate) { setError('Enter a real date that is today or earlier.'); return; }
    updateProfile({ soberDate }); updateCentral({ soberDate }); setNow(new Date()); setEditing(false);
  }
  function toggleDate() {
    setDateInput(days === null ? '' : formatRecoveryDate(profile.soberDate, profile.dateFormat));
    setEditing(!editing); setError('');
  }
  return <ScreenScrollView testID="fg-tracker" style={[ui.screen,{backgroundColor:tabBackground}]} keyboardShouldPersistTaps="handled"
    contentContainerStyle={[ui.content, s.trackerContent, { paddingTop: insets.top + 13, paddingBottom: 18 }]}>
    <FieldGuideTabHeader title="Tracker"/>
    <View style={s.tracker} testID="tracker-panel">
      <LinearGradient colors={['#10274B','#173F57','#536E8A',trackerUrgeGradientEnd]} locations={[0,.57,.76,1]} start={{x:0.5,y:0}} end={{x:0.5,y:1}} style={StyleSheet.absoluteFill} />
      <RecoveryArt scene="horizon" large />
      <Text style={s.kicker}>{alcohol ? 'ALCOHOL-FREE TIME' : 'TIME SINCE YOUR START'}</Text>
      <View style={s.metrics}>
        {days === null ? <Text style={s.unset}>Start when you’re ready.</Text> : <>
          <View style={[s.count, s.total]}>
            <Text testID="preview-sober-days" style={s.digits}>{days}</Text>
            <Text style={s.units}>{days === 1 ? 'day of recovery' : 'days of recovery'}</Text>
          </View>
          {days >= 7 && <View style={[s.metric, s.weeks]}><Text style={s.metricText}>{Math.floor(days / 7)} {Math.floor(days / 7) === 1 ? 'full week' : 'full weeks'}</Text></View>}
          {!!next && <View style={[s.metric, s.target]}><Text style={s.metricText}>{next.target - days} {next.target - days === 1 ? 'day' : 'days'} to your next milestone</Text></View>}
        </>}
        <View testID="fg-pledge-streak" style={[s.metric, s.pledgeStreak]}><Text style={s.metricText}>{pledgeStreak} {pledgeStreak === 1 ? 'day' : 'days'} of Daily Pledge streak</Text></View>
        <View testID="fg-check-in-streak" style={[s.metric, s.checkInStreak]}><Text style={s.metricText}>{checkInStreak} {checkInStreak === 1 ? 'day' : 'days'} of Daily Check-in streak</Text></View>
      </View>
      <Pressable accessibilityRole="button" onPress={toggleDate} style={s.date} testID="tracker-edit-date">
        <CalendarDays size={17} color="#D7E9F5" /><Text style={s.dateText}>{editing ? 'Cancel' : days === null ? 'Set a start date' : 'Edit start date'}</Text>
      </Pressable>
      <Text style={s.motto}>One day at a time</Text>
      <View style={s.urgeFooter}>
        <Pressable testID="tracker-urge-link" accessibilityRole="link" accessibilityLabel="Log an Urge"
          onPress={() => router.push('/log-an-urge')} style={s.urgeLink}>
          <Text style={s.urgeLabel}>Log an Urge</Text><Waves size={19} color="#000000" aria-hidden />
        </Pressable>
      </View>
    </View>
    {editing && <View style={ui.card}>
      <PreviewDateInput format={profile.dateFormat} value={dateInput} onChange={(x) => { setDateInput(x); setError(''); }} />
      {!!error && <Text style={ui.error} accessibilityLiveRegion="polite">{error}</Text>}
      <PreviewButton label="Save start date" onPress={updateDate} />
    </View>}
    {<View testID="fg-milestone-entry" style={s.milestone}>
      <View style={s.badge}><Sparkles size={21} color="#17486F" /></View>
      <View style={{ flex:1, gap: 5 }}>
        <Text testID="fg-next-milestone-date" style={s.milestoneLabel}>Next Milestone{nextDate ? <Text style={s.milestoneDate}>{` - Will be reached on ${nextDate}`}</Text> : null}</Text>
        <Text style={s.milestoneDays}>{next ? next.target + (next.target === 1 ? ' day' : ' days') : 'Milestones'}</Text>
        {next&&<View accessibilityRole="progressbar" accessibilityLabel="Progress toward next milestone" accessibilityValue={{ min: 0, max: 100, now: milestonePct }} aria-valuemin={0} aria-valuemax={100} aria-valuenow={milestonePct} style={s.rail}>
          <View style={[s.fill, { width: `${milestonePct}%` }]} />
        </View>}

      </View>
    </View>}
    <View testID="fg-tracker-today-block" style={s.daily}>
      <PreviewButton quiet label="Go to Today" onPress={() => router.push('/(tabs)/today')} />
    </View>
    <View style={[ui.card,ui.iceCard]}>
      <Text style={ui.caption}>RECOVERY POINTS</Text>
      <Text style={ui.section}>{5*(new Set(pledges.filter(p=>p.completed).map(p=>p.date)).size+new Set(entries.map(e=>e.day)).size)} points earned</Text>
      <Text style={ui.small}>Earn 5 points for each day you pledge and 5 for each day you check in. A slip never subtracts points.</Text>
    </View>
    <Trackers/>
  </ScreenScrollView>;
}
const s=StyleSheet.create({
  trackerSurface:{ backgroundColor:'#E9F1F9' },
  trackerContent:{ flexGrow:1, gap:12 },
  tracker:{ minHeight:255, justifyContent:'center', borderRadius:26,overflow:'hidden',paddingHorizontal:20,paddingTop:19,paddingBottom:0, gap:10,backgroundColor:'#163D53',borderColor:'#24536C',borderWidth:1 },
  kicker:{ color:'#D7E9F5',fontSize:12,letterSpacing:1.7,fontWeight:'800' },
  motto:{ color:'#FFFFFF',fontSize:27,lineHeight:34,textAlign:'center',fontWeight:'700' },
  urgeFooter:{marginTop:12,paddingVertical:2},
  urgeLink:{ minHeight:44,alignSelf:'center',flexDirection:'row',alignItems:'center',gap:7 },
  urgeLabel:{ color:'#000000',fontSize:16,fontWeight:'700' },
  metrics:{ gap:6, marginTop:4 },
  total:{backgroundColor:'#88E4D1',borderTopRightRadius:28,borderRadius:13,paddingHorizontal:13,paddingVertical:3,alignSelf:'flex-start',minWidth:'77%',paddingRight:23},
  metric:{alignSelf:'flex-start',borderRadius:11,borderTopRightRadius:23,paddingVertical:9,paddingHorizontal:13,maxWidth:'100%'},
  weeks:{backgroundColor:'#ADDDF5',minWidth:'55%'},
  target:{backgroundColor:'#CFC7FB',minWidth:'68%'},
  pledgeStreak:{backgroundColor:'#F5C3DE',minWidth:'68%'},
  checkInStreak:{backgroundColor:'#F4E29C',minWidth:'68%'},
  metricText:{color:'#152C48',fontSize:14,fontWeight:'700'},
  count:{ flexDirection:'row',alignItems:'baseline',gap:8,flexWrap:'wrap' },
  digits:{ color:'#123B46',fontSize:64,lineHeight:68,fontWeight:'800',fontVariant:['tabular-nums'],letterSpacing:-3 },
  units:{ color:'#123B46',fontSize:23,fontWeight:'600' },
  unset:{ color:'#F0F2FF',fontSize:29,fontWeight:'800',lineHeight:34 },
  date:{ alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:7,minHeight:44 },
  dateText:{ color:'#E3E8FF',fontSize:14,fontWeight:'700' },
  milestone:{ backgroundColor:'#8398B3',borderColor:'#607A9A',borderWidth:1,borderRadius:22,padding:16,flexDirection:'row',alignItems:'center',gap:12 },
  badge:{ width:44,height:44,borderRadius:17,backgroundColor:'#D7E7F6',alignItems:'center',justifyContent:'center' },
  milestoneLabel:{ color:'#10274B',fontSize:14,fontWeight:'800' },
  milestoneDate:{ fontWeight:'600' },
  milestoneDays:{ color:ink.ink,fontSize:21,fontWeight:'800' },
  milestoneHint:{ color:ink.secondary,fontSize:12 },
  rail:{ height:6, borderRadius:3,backgroundColor:'#D4E2ED',overflow:'hidden' },
  fill:{ height:6,borderRadius:3,backgroundColor:'#244568' },
  daily:{ backgroundColor:'#74C0B6',borderColor:'#4A9F95',borderWidth:1,borderRadius:22,padding:16,gap:9 },
});
