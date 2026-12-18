import React, { useEffect, useState } from 'react';
import { MyWhyFirstPledge } from './MyWhy';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HandHeart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useUser } from '../core/domains/useUser';
import { usePledges } from '../core/domains/usePledges';
import { usePledgesStore } from '../features/pledges/state/usePledgesStore';
import { getGuidanceDateKey } from '../utils/checkInDate';
import { getPledgeText } from '../utils/dailyPledge';
import { reviewPalette as ink } from '../constants/reviewPalette';
import { PreviewButton, previewStyles as ui } from './PreviewRecoveryUI';

export function DailyPledgeCard() {
  const router = useRouter();
  const { profile } = useUser();
  const { pledges, addPledge } = usePledges();
  const ready = usePledgesStore.use.hasHydrated();
  const [day, setDay] = useState(() => getGuidanceDateKey());
  useEffect(() => {
    const refresh = setInterval(() => setDay(getGuidanceDateKey()), 15000);
    return () => clearInterval(refresh);
  }, []);
  const [invite,setInvite]=useState(false);
  const accepted = pledges.find(item => item.date === day && item.completed);
  const statement = getPledgeText(profile.dailyPledgeText);
  return <View testID="fg-today-pledge" style={[ui.card, styles.todayCard]}>
    <View style={styles.heading}>
      <HandHeart size={21} color={ink.green} />
      <Text style={[ui.section, styles.pledgeHeading]} accessibilityRole="header">Daily Pledge</Text>
    </View>
    <Text style={[ui.text, styles.statement]}>{accepted?.statement ?? statement}</Text>
    {accepted ? <Text accessibilityLiveRegion="polite" style={styles.accepted}>Accepted for today</Text> :
      <PreviewButton quiet whiteChoice testID="fg-pledge-accept" label="Accept" accessibilityLabel="Accept Daily Pledge" disabled={!ready} onPress={() => {
        if(!pledges.some(item=>item.completed))setInvite(true);
        const currentDay = getGuidanceDateKey();
        addPledge({ id: `pledge-${currentDay}`, date: currentDay, completed: true, statement, note: '' });
        setDay(currentDay);
      }} />}
    {invite&&<MyWhyFirstPledge/>}
    <Pressable accessibilityRole="link" accessibilityLabel="Change Daily Pledge in Settings"
      onPress={() => router.push('/settings')} style={styles.settingsLink}>
      <Text style={[ui.small, styles.linkText]}>Change in settings</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  todayCard: { backgroundColor: '#E1F3EE', borderColor: '#AACFC6' },
  pledgeHeading: { fontSize: 24, lineHeight: 29, fontWeight: '800' },
  statement: { textAlign: 'center', fontSize: 19, lineHeight: 27, fontWeight: '700', paddingVertical: 4 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  accepted: { color: '#14564F', fontWeight: '800', fontSize: 15, paddingVertical: 6 },
  settingsLink: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', marginVertical: -8 },
  linkText: { color: ink.purple, textDecorationLine: 'underline' },
});
