import {PersonalPatterns,PlanLink} from '../../../components/PlanTools';
import {useSubscription} from '../../../providers/SubscriptionProvider';
import {weekEntries} from '../../../utils/recoveryAccess';
import {getLocalDateKey} from '../../../utils/checkInDate';
import { FieldGuideTabHeader } from '../../../components/FieldGuideTabHeader';
import { ProgressSavings } from '../../../components/ProgressSavings';
import { milestonePalettes } from '../../recovery-guide';
import { GuideOpenButton, useFieldDesign, useFieldTabBackground } from '../../../components/FieldGuideUI';
import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, CalendarDays, Flag, Sparkles } from 'lucide-react-native';
import { reviewPalette as ink } from '../../../constants/reviewPalette';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useIsFocused, useRouter } from 'expo-router';
import { ScreenScrollView } from '../../../components/ScreenScrollView';
import { previewStyles as ui } from '../../../components/PreviewRecoveryUI';
import { useQuickCheckInStore } from '../../../stores/useQuickCheckInStore';
import { reflectionSummary, recoveryDays } from '../../../utils/previewRecovery';
import { milestones as MILESTONE_DATA, milestoneTargetDays } from '../../../constants/fieldGuide';
import { MilestoneBadge,MilestoneCelebration,useMilestoneCelebration } from '../../../components/MilestoneCelebration';
import { useUser } from '../../../core/domains/useUser';

function ProgressArt({kind}: {kind:'milestones'|'recap'|'history'}) {
  return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    pointerEvents="none" style={styles.art}>
    <Svg width={140} height={100} viewBox="0 0 140 100">
      {kind === 'milestones' ? <>
        <Circle cx={102} cy={59} r={44} stroke="#7E63B0" opacity={.37} strokeWidth={1.3} fill="none"/>
        <Circle cx={102} cy={59} r={34} stroke="#7E63B0" opacity={.3} strokeWidth={1.3} fill="none"/>
        <Path d="M103 32l5 17 16 5-16 5-5 17-5-17-16-5 16-5Z" fill="#7955B6" opacity={.31}/>
        <Circle cx={68} cy={81} r={3.5} fill="#7955B6" opacity={.4}/>
      </> : kind === 'recap' ? <>
        <Path d="M8 79 Q41 48 67 68 T139 32 M25 93 Q57 65 85 77 T143 54" stroke="#347FA8" opacity={.4} strokeWidth={2} fill="none"/>
        <Circle cx={108} cy={35} r={17} fill="#579CCA" opacity={.2}/>
        <Circle cx={108} cy={35} r={8} stroke="#347FA8" strokeWidth={1.5} opacity={.35} fill="none"/>
      </> : <>
        <Rect x={66} y={18} width={62} height={67} rx={10} stroke="#308C65" opacity={.38} strokeWidth={1.4} fill="none"/>
        <Path d="M67 35H128 M78 66L90 54 101 60 116 45" stroke="#308C65" fill="none" opacity={.47} strokeWidth={2}/>
        {[78,90,101,116].map((x,i)=><Circle key={x} cx={x} cy={[66,54,60,45][i]} r={3.5} fill="#308C65" opacity={.5}/>)}
      </>}
    </Svg>
  </View>;
}

export default function SimpleProgress() {
  const router = useRouter();
  const tabBackground=useFieldTabBackground();
  const insets = useSafeAreaInsets();
  const milestoneColors=milestonePalettes[useFieldDesign()];
  const { profile,isLoading,isOnboarded } = useUser();
  const focused=useIsFocused();
  const [clock,setClock]=useState(()=>new Date());
  useEffect(()=>{if(!focused)return;setClock(new Date());const t=setInterval(()=>setClock(new Date()),30000);return ()=>clearInterval(t);},[focused]);
  const { load, entries, ready } = useQuickCheckInStore();
  const [error, setError] = useState(false);
  useEffect(() => { void load().catch(() => setError(true)); }, [load]);
  const summary = reflectionSummary(weekEntries(entries,getLocalDateKey()));
  const {isPremium}=useSubscription();
  const days = recoveryDays(profile.soberDate,clock);
  const targets = MILESTONE_DATA.map(m => ({ milestone:m, days: milestoneTargetDays(m, profile.soberDate)}));
  const next = days === null ? undefined : targets.find(x => x.days > days);
  const last = days === null ? undefined : targets.filter(x => x.days <= days).at(-1);
  const {shown,close}=useMilestoneCelebration(focused && isOnboarded && !isLoading,last?.milestone);
  const remaining = next && days !== null ? next.days - days : 0;
  const timeline = [
    next && {days:next.days, name:`Coming up - ${remaining} ${remaining === 1 ? 'day' : 'days'} to go`, medal:undefined},
    last && {days:last.days, name:'Reached', medal:last.milestone},
  ].filter(row => row !== undefined);
  return <ScreenScrollView testID="fg-progress" style={[ui.screen,{backgroundColor:tabBackground}]} contentContainerStyle={[ui.content,{ paddingTop: insets.top + 22 }]}>
    {shown&&focused&&<MilestoneCelebration milestone={shown} reachedDays={milestoneTargetDays(shown,profile.soberDate)} onClose={close}/>}
    <FieldGuideTabHeader caption="LOOK HOW FAR YOU’VE COME" title="Progress"/>
    {Platform.OS === 'web' && profile.name === 'Preview' &&
      <Text testID="fg-preview-sample-label" style={ui.small}>Preview only · Includes 60 days of sample history.</Text>}
    <View testID="fg-progress-milestones" style={[ui.card, styles.card,{backgroundColor:milestoneColors.card,borderColor:milestoneColors.edge}]}>
      <ProgressArt kind="milestones" />
      <View style={styles.heading}><Sparkles size={21} color={ink.purple}/><Text accessibilityRole="header" style={[styles.title,{color:milestoneColors.ink}]}>Your milestones</Text>
        <GuideOpenButton title="Your milestones" onPress={() => router.push({pathname:'/recovery-guide',params:{id:'milestones'}})} /></View>
      {!timeline.length && <Text style={[ui.text, styles.copy,{color:milestoneColors.ink}]}>{days === null ? 'Set a start date to track your milestones.' : 'You’ve reached every milestone shown here.'}</Text>}
      {timeline.map(({days:count, name, medal}) => <View key={name} style={styles.timeline}>
        {medal?<MilestoneBadge milestone={medal}/>:<View style={[styles.badge,{backgroundColor:"#DDD6F9"}]}><Flag size={19} color={ink.purple}/></View>}
        <View style={{flex:1}}><Text style={[ui.small, styles.copy,{color:milestoneColors.ink}]}>{name}</Text><Text style={[styles.title,{color:milestoneColors.ink}]}>{count} {count === 1 ? 'day' : 'days'}</Text></View>
      </View>)}
    </View>
    <View testID="fg-progress-recap" style={[ui.card, styles.card, styles.blue]}>
      <ProgressArt kind="recap" />
      <View style={styles.heading}><Activity size={21} color="#225A7C"/><Text accessibilityRole="header" style={styles.title}>Daily Check-in recap</Text>
        <GuideOpenButton title="Daily Check-in recap" onPress={() => router.push('/check-in-recap')} /></View>
      <Text style={[ui.text, styles.copy]}>{error ? 'Could not load check-ins.' : !ready ? 'Loading your check-ins…' :
        summary.count < 3 ? 'A recap appears after three check-ins.' : `${summary.count} recent Daily Check-ins`}</Text>
    </View>
    <View testID="fg-progress-history" style={[ui.card, styles.card, styles.green]}>
      <ProgressArt kind="history" />
      <View style={styles.heading}><CalendarDays size={21} color="#21664F"/><Text accessibilityRole="header" style={styles.title}>Daily Check-in history</Text>
        <GuideOpenButton title="Daily Check-in history" onPress={() => router.push('/check-in-history')} /></View>
      <Text style={[ui.text, styles.copy]}>Explore trends and past entries.</Text>
    </View>
    <ProgressSavings days={days}/>
    {isPremium ? <PersonalPatterns entries={entries}/> : <PlanLink label="Explore patterns with Premium"/>}
  </ScreenScrollView>;
}
const styles = StyleSheet.create({
  card:{overflow:'hidden',position:'relative',backgroundColor:'#E8DFF6'},
  blue:{backgroundColor:'#D9EDFA',borderColor:'#A7C9DF'},
  green:{backgroundColor:'#D9F1E6',borderColor:'#A3CCB9'},
  art:{position:'absolute',right:0,bottom:0,opacity:.68},
  heading:{flexDirection:'row',alignItems:'center',gap:8},
  title:{flex:1,flexShrink:1,color:'#192E46',fontSize:19,lineHeight:24,fontWeight:'800'},
  copy:{color:'#314E63'},
  timeline:{flexDirection:'row',gap:12,alignItems:'center',paddingVertical:4},
  badge:{width:38,height:38,borderRadius:14,alignItems:'center',justifyContent:'center'},
});
