import {DailyDirection} from '../../components/PlanTools';
import { useFieldTabBackground } from '../../components/FieldGuideUI';
import { FieldGuideTabHeader } from '../../components/FieldGuideTabHeader';
import React, { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { RecoveryArt } from '../../components/RecoveryArt';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Circle } from 'lucide-react-native';
import { ScreenScrollView } from '../../components/ScreenScrollView';
import { PreviewButton, previewStyles as ui } from '../../components/PreviewRecoveryUI';
import { useQuickCheckInStore } from '../../stores/useQuickCheckInStore';
import { useUser } from '../../core/domains/useUser';
import { formatRecoveryDate } from '../../utils/recoveryDateFormat';
import { getLocalDateKey } from '../../utils/checkInDate';
import { MyWhyToday } from '../../components/MyWhy';
import { DailyPledgeCard } from '../../components/DailyPledgeCard';
import { TodayOptionalLogs } from "../../components/TodayOptionalLogs";

export default function TodayScreen() {
  const router = useRouter();
  const tabBackground=useFieldTabBackground();
  const insets = useSafeAreaInsets();
  const day = new Date();
  const { profile } = useUser();
  const { entries, load, ready } = useQuickCheckInStore();
  const isDone = entries.some(x => x.day === getLocalDateKey(day));
  useEffect(() => { void load().catch(() => {}); }, [load]);
  const StatusIcon = isDone ? CheckCircle2 : Circle;
  return <ScreenScrollView testID="fg-today" style={[ui.screen,{backgroundColor:tabBackground}]} contentContainerStyle={[ui.content, {paddingTop: insets.top + 24 }]}>
    <FieldGuideTabHeader caption={formatRecoveryDate(day, profile.dateFormat)} title="Today"/>
    <DailyPledgeCard />
    <MyWhyToday />
    <LinearGradient testID="fg-today-checkin" colors={['#F3EFFF','#E9E9FD','#DEE6FC']} start={{x:0,y:0}} end={{x:1,y:1}} style={{borderRadius:26,overflow:'hidden',padding:20,gap:11,borderWidth:1,borderColor:'#BCC9EC'}}>
      <RecoveryArt scene="rhythm" />
      <Text style={[ui.caption,{color:'#354D83'}]}>A MOMENT FOR YOU</Text>
      <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
        <StatusIcon size={24} color="#31507C"/>
        <Text style={[ui.section,{color:'#172C4F',fontSize:24,lineHeight:29,fontWeight:'800'}]}>Daily Check-in</Text>
      </View>
      <Text style={[ui.text,{color:'#334B70',maxWidth:220}]}>{isDone ? 'Daily Check-in saved for today' : 'Notice how you’re feeling. Answer only what helps.'}</Text>
      <PreviewButton label={isDone ? 'Review Daily Check-in' : 'Start Daily Check-in'} quiet disabled={!ready} onPress={() => router.push({ pathname: '/quick-check-in', params: {from: 'today'} })} />
    </LinearGradient>
    <TodayOptionalLogs dateFormat={profile.dateFormat} onStumble={() => router.push('/relapse-recovery')} />
    {ready && <DailyDirection entries={entries}/>}
  </ScreenScrollView>;
}
