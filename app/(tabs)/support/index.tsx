import { useFieldTabBackground } from '../../../components/FieldGuideUI';
import { FieldGuideTabHeader } from '../../../components/FieldGuideTabHeader';
import { GuideRow } from '../../../components/FieldGuideUI';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeartHandshake, LifeBuoy } from 'lucide-react-native';
import { RecoveryArt } from '../../../components/RecoveryArt';
import { reviewPalette as ink } from '../../../constants/reviewPalette';
import { Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ScreenScrollView } from '../../../components/ScreenScrollView';
import { previewStyles as ui } from '../../../components/PreviewRecoveryUI';

export default function SimpleSupport() {
  const router = useRouter();
  const tabBackground=useFieldTabBackground();
  const insets = useSafeAreaInsets();
  const cool = {backgroundColor:'#EAF5FD',borderColor:'#BACFE2'};
  const lavender = {backgroundColor:'#F1EDF9',borderColor:'#D0C5E3'};
  const row = {backgroundColor:'#F9FCFF',borderColor:'#C5D5E6'};
  const readable = {color:'#34485F'};
  return <ScreenScrollView testID="fg-support" style={[ui.screen,{backgroundColor:tabBackground}]} contentContainerStyle={[ui.content,{ paddingTop: insets.top + 22 }]}>
    <Stack.Screen options={{ title: 'Support', headerShown: false }} />
    <FieldGuideTabHeader caption="YOU DON’T HAVE TO DO THIS ALONE" title="Support"/>
    <View style={[ui.card, cool, {overflow:'hidden'}]}>
      <RecoveryArt scene="orbit"/>
      <HeartHandshake size={24} color={ink.green}/>
      <Text style={[ui.section,{maxWidth:177,fontSize:24,lineHeight:28,color:'#192F48'}]}>Reach someone you trust</Text>
      <Text style={[ui.text,readable]}>Manage your trusted contacts. You choose when to call or text.</Text>
      <GuideRow surface={row} title="Trusted contacts" onPress={() => router.push('/preview-trusted-contacts')} />
    </View>
    <View style={[ui.card,lavender]}><View style={{flexDirection:'row',gap:9,alignItems:'center'}}><LifeBuoy size={21} color={ink.purple}/><Text style={[ui.section,{color:"#192F48"}]}>Helplines and resources</Text></View>
      <Text style={[ui.text,readable]}>This app isn’t monitored and isn’t an emergency service.</Text>
      <GuideRow surface={row} title="Find ongoing support" onPress={() => router.push({pathname:'/recovery-guide',params:{id:'ongoing'}})} />
      <GuideRow surface={row} title="Find helplines and resources" onPress={() => router.push('/preview-help-directory')} />
    </View>
    <View style={ui.card}><Text style={ui.section}>Accountability</Text>
      <GuideRow surface={row} title="Commitments and partners" detail="Make a commitment for free. Premium adds partner check-in reminders." onPress={()=>router.push('/accountability')}/>
    </View>
  </ScreenScrollView>;
}
