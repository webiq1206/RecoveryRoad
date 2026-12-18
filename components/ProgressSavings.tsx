import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Coins } from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useUser } from '../core/domains/useUser';
import { useAppStore } from '../stores/useAppStore';
import { newYouSaveAction, newYouWhiteAction } from '../constants/fieldGuideToolTones';
import { PreviewButton, previewStyles as ui } from './PreviewRecoveryUI';

const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const hours = new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
function parseBaseline(value:string, max:number) {
  const v=value.trim();
  if (!v) return 0;
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(v)) return null;
  const n=Number(v);
  return n<=max?n:null;
}
export function ProgressSavings({days,projection=false,newYouTone=false}:{days:number|null;projection?:boolean;newYouTone?:boolean}) {
  const {profile,updateProfile}=useUser();
  const updateCentral=useAppStore.use.updateUserState();
  const [editing,setEditing]=useState(false),[time,setTime]=useState(''),[money,setMoney]=useState(''),[error,setError]=useState('');
  const dailyMoney=Number.isFinite(profile.dailySavings)&&profile.dailySavings>0?profile.dailySavings:0;
  const dailyHours=Number.isFinite(profile.timeSpentDaily)&&profile.timeSpentDaily>0&&profile.timeSpentDaily<=24?profile.timeSpentDaily:0;
  const moneySaved=days!==null&&dailyMoney>0?currency.format(days*dailyMoney):null;
  const timeSaved=days!==null&&dailyHours>0?hours.format(days*dailyHours)+' '+(days*dailyHours===1?'hour':'hours'):null;
  const save=()=>{
    const timeSpentDaily=parseBaseline(time,24),dailySavings=parseBaseline(money,999999);
    if(timeSpentDaily===null||dailySavings===null){setError('Enter 0 to 24 hours and up to $999,999 per day. Use no more than two decimal places.');return;}
    const updates={timeSpentDaily,dailySavings};
    updateProfile(updates); updateCentral(updates); setEditing(false); setError('');
  };
  return <View testID="fg-progress-savings" style={[ui.card,s.card,newYouTone&&newYouWhiteAction]}>
    {!projection && <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.art}>
      <Svg width={124} height={78} viewBox="0 0 124 78">
        <Circle cx={89} cy={22} r={49} fill="#B5DBD5" opacity={0.65}/>
        <Circle cx={91} cy={27} r={21} stroke="#4B867C" strokeWidth={1} fill="none" opacity={0.55}/>
        <Path d="M91 15V27L100 32M44 66L63 49L77 54L91 40L108 42" stroke="#287465" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.65}/>
      </Svg>
    </View>}
    <View style={s.heading}><Coins size={21} color="#2A5D64"/><Text accessibilityRole="header" style={s.title}>{projection ? `${days}-day estimate` : 'Savings'}</Text></View>
    <View style={s.metrics}>
      <View style={s.metric}><Text style={s.label}>Time reclaimed</Text><Text testID="fg-savings-time" style={s.amount}>{timeSaved??'Not calculated'}</Text></View>
      <View style={s.metric}><Text style={s.label}>Money not spent</Text><Text testID="fg-savings-money" style={s.amount}>{moneySaved??'Not calculated'}</Text></View>
    </View>
    <Text style={ui.small}>{days===null?'Set a start date to calculate your savings.':projection?'Uses the same daily time and spending figures as Progress → Savings.':'Estimates use your usual daily time and spending and the full days on your Tracker.'}</Text>
    {editing ? <>
      <Text style={s.label}>Hours per day</Text>
      <TextInput testID="fg-savings-hours-input" accessibilityLabel="Hours per day" keyboardType="decimal-pad" value={time} onChangeText={setTime} placeholder="Optional" maxLength={10} style={ui.field}/>
      <Text style={s.label}>Dollars per day (USD)</Text>
      <TextInput testID="fg-savings-money-input" accessibilityLabel="Dollars per day" keyboardType="decimal-pad" value={money} onChangeText={setMoney} placeholder="Optional" maxLength={10} style={ui.field}/>
      {!!error&&<Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
      <View style={ui.row}><PreviewButton surface={newYouTone?newYouSaveAction:undefined} label="Save estimates" onPress={save}/><PreviewButton label="Cancel" quiet onPress={()=>setEditing(false)}/></View>
    </> : <PreviewButton quiet label={dailyMoney||dailyHours?'Edit daily estimates':'Add daily estimates'} onPress={()=>{setMoney(dailyMoney?String(dailyMoney):'');setTime(dailyHours?String(dailyHours):'');setError('');setEditing(true);}}/>}
  </View>;
}
const s=StyleSheet.create({
  card:{backgroundColor:'#D9EEEC',borderColor:'#9ABFC0',overflow:'hidden'},art:{position:'absolute',top:0,right:0},heading:{flexDirection:'row',alignItems:'center',gap:8},
  title:{color:'#192E46',fontSize:19,lineHeight:24,fontWeight:'800'},
  metrics:{flexDirection:'row',flexWrap:'wrap',gap:8},metric:{flexGrow:1,flexBasis:120,borderRadius:12,backgroundColor:'#FFFFFF',padding:11},
  label:{color:'#314E63',fontSize:13,lineHeight:19,fontWeight:'600'},
  amount:{color:'#192E46',fontSize:18,lineHeight:23,fontWeight:'800'},
});
