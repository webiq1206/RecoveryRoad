import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { ScreenScrollView } from './ScreenScrollView';
import { PreviewButton, previewStyles as ui } from './PreviewRecoveryUI';
import { fieldGuideToolTones, type FieldGuideTool } from '../constants/fieldGuideToolTones';
import { reviewPalette as p } from '../constants/reviewPalette';

export const designOptions = [
  {id:'coast', title:'Deep Coast', detail:'Richer pastels, glacier blue and deep teal.', colors:['#224558','#197E82','#C6F0E8'], layout:'Layered cards and a bright reading canvas.'},
  {id:'night', title:'Night Tide', detail:'Dark navy, ocean blues and seafoam.', colors:['#0E2035','#195263','#8AE4DA'], layout:'Quiet dark surfaces and a vertical trail.'},
  {id:'violet', title:'Indigo Dusk', detail:'Dark indigo, muted lavender and cool blue.', colors:['#201A3C','#493D7C','#D3C6FF'], layout:'Framed panels and alternating violet surfaces.'},
  {id:'original', title:'Original palette', detail:'The familiar soft blue, teal and lavender.', colors:['#284BB4','#DDEFFB','#EEE7FA'], layout:'A familiar light baseline in this same copy.'},
] as const;
type Design = typeof designOptions[number]['id'];
const designSwatch = {
  coast: { selected:'#14666A', edge:'#A6E7E7', text:'#FFFFFF' },
  night: { selected:'#123F4D', edge:'#9DDCDF', text:'#FFFFFF' },
  violet: { selected:'#3C3268', edge:'#DAD2FF', text:'#FFFFFF' },
  original: { selected:'#C4DEEF', edge:'#6586A5', text:'#192F48' },
} as const;
const themeKey = 'rr:four-pillars:theme';
let currentDesign: Design = 'coast';
let readingDesign: Promise<void>|undefined;
const subscribers = new Set<(design:Design)=>void>();
const isDesign = (value:unknown):value is Design=>designOptions.some(t=>t.id===value);
const syncDesign=(id:Design)=>{
  currentDesign=id;
  if(Platform.OS==='web'&&typeof document!=='undefined')document.documentElement.dataset.fieldGuide=id;
  subscribers.forEach(listener=>listener(id));
};
export function useFieldDesign() {
  const [theme,setTheme]=useState(currentDesign);
  useEffect(()=>{
    subscribers.add(setTheme);
    if(!readingDesign)readingDesign=AsyncStorage.getItem(themeKey).then(x=>{if(isDesign(x)&&currentDesign==='coast')syncDesign(x);}).catch(()=>{});
    setTheme(currentDesign);return()=>{subscribers.delete(setTheme);};
  },[]);
  return theme;
}
async function setDesign(id:Design) {
  await AsyncStorage.setItem(themeKey,id);
  syncDesign(id);
}
export function useFieldTabBackground(){
  const theme=useFieldDesign();
  return {coast:'#B4D5D9',night:'#426571',violet:'#797097',original:'#E3EFF6'}[theme];
}
export function Panel({children,tone='paper',testID,surface}: {children:React.ReactNode;tone?:'paper'|'ice'|'mint'|'violet';testID?:string;surface?:typeof whiteGuideSurface}) {
  return <View {...(Platform.OS==='web'?{dataSet:{'fg-tone':tone}}:{})} testID={testID} style={[ui.card,tone==='ice'&&ui.iceCard,tone==='mint'&&ui.mintCard,tone==='violet'&&ui.lavenderCard,surface]}>{children}</View>;
}
export const whiteGuideSurface = { backgroundColor: '#FFFFFF', borderColor: '#91A8C3' };
export function GuideScreen({backdrop,toolTone,title,kicker='FIELD GUIDE',subtitle,children,compact=false,pageColor}: {title:string;kicker?:string;subtitle?:string;children:React.ReactNode;compact?:boolean;backdrop?:'guides'|'urge'|'new-you';toolTone?:FieldGuideTool;pageColor?:string}) {
  const theme=useFieldDesign();
  const colors=theme==='night'?['#133448','#154e60']:theme==='violet'?['#29214d','#493c74']:theme==='original'?['#e5f2fd','#eeebfa']:['#d8f0f2','#bedeea'];
  const light=theme==='original'||theme==='coast';
  const backgroundColor = backdrop === 'guides' ? '#D2E5F5' : backdrop === 'new-you' ? '#DFD8F2' : '#C6E5E2';
  return <ScreenScrollView testID={backdrop ? 'fg-guide-'+backdrop : 'fg-guide'} style={[ui.screen,toolTone ? {backgroundColor:fieldGuideToolTones[toolTone].page} : backdrop&&{backgroundColor},pageColor&&{backgroundColor:pageColor}]} contentContainerStyle={[ui.content,compact&&{gap:10,paddingTop:12,paddingBottom:18}]} keyboardShouldPersistTaps="handled">
    <Stack.Screen options={{ title, headerTitle:()=>null }} />
    {toolTone ? <ToolPageHeading tone={toolTone} title={title} kicker={kicker} subtitle={subtitle}/> : <LinearGradient colors={colors as [string,string]} start={{x:0,y:0}} end={{x:1,y:1}} testID="fg-guide-hero" style={[s.hero,compact&&{padding:14,gap:3}]}>
      <View style={s.line}><Compass size={18} color={light?'#214363':'#CDEBF7'}/><Text style={[ui.caption,{color:light?'#214363':'#CDEBF7'}]}>{kicker}</Text></View>
      <Text accessibilityRole="header" style={[ui.hero,{color:light?'#192F48':'#F6F8FF'},compact&&{fontSize:30,lineHeight:34}]}>{title}</Text>
      {subtitle&&<Text style={[ui.text,{color:light?'#284961':'#E3EDFA'}]}>{subtitle}</Text>}
    </LinearGradient>}
    {children}
  </ScreenScrollView>;
}
export function ToolPageHeading({tone,title,kicker='TOOLS',subtitle}: {tone:FieldGuideTool;title:string;kicker?:string;subtitle?:string}) {
  const colors=fieldGuideToolTones[tone];
  const deepInk=tone==='guides'?'#14283D':undefined;
  return <View testID="fg-guide-hero" style={[s.hero,{backgroundColor:colors.card,borderColor:colors.border,borderWidth:1}]}>
    <View style={s.line}><Compass size={18} color={deepInk??"#214363"}/><Text style={[ui.caption,{color:deepInk??'#214363'}]}>{kicker}</Text></View>
    <Text accessibilityRole="header" style={[ui.hero,{color:'#192F48'}]}>{title}</Text>
    {subtitle&&<Text style={[ui.text,{color:deepInk??'#284961'}]}>{subtitle}</Text>}
  </View>;
}

export function GuideRow({title,detail,onPress,testID,tone='paper',surface,textColor,openTextColor,leading}: {title:string;detail?:string;onPress:()=>void;testID?:string;tone?:'ice'|'mint'|'violet'|'paper';surface?:{backgroundColor:string;borderColor:string};textColor?:string;openTextColor?:string;leading?:React.ReactNode}) {
  return <View style={[s.row,tone==='ice'&&ui.iceCard,tone==='mint'&&ui.mintCard,tone==='violet'&&ui.lavenderCard,surface]} testID={testID} {...(Platform.OS==='web'&&!surface?{dataSet:{'fg-open-block':tone}}:{})}>
    {leading}<View style={{flex:1,gap:4}}><Text accessibilityRole="header" style={[ui.section,{fontSize:18,lineHeight:24},surface&&{color:'#192E46'},textColor&&{color:textColor}]}>{title}</Text>{detail&&<Text style={[ui.small,surface&&{color:'#364E65'},textColor&&{color:textColor}]}>{detail}</Text>}</View>
    <GuideOpenButton title={title} onPress={onPress} textColor={openTextColor??textColor} />
  </View>;
}

export function GuideOpenButton({title,onPress,textColor}: {title:string;onPress:()=>void;textColor?:string}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={'Open '+title} onPress={onPress} style={({pressed})=>[s.open,pressed&&{opacity:.75}]}>
    <Text style={[s.openText,textColor&&{color:textColor}]}>Open</Text>
  </Pressable>;
}

export function FieldDesignChooser() {
  const theme=useFieldDesign(),router=useRouter();
  return <GuideScreen title="Choose a design" kicker="RECOVERYROAD" subtitle="Same tools and entries. Different colors.">
    {designOptions.map(option=>{
      const swatch=designSwatch[option.id], selected=theme===option.id;
      return <Panel key={option.id} testID={'fg-design-card-'+option.id} surface={{backgroundColor:option.colors[1],borderColor:swatch.edge}}>
      <View style={{flexDirection:'row',gap:5}} aria-hidden>{option.colors.map(color=><View key={color} style={{width:23,height:12,borderRadius:8,backgroundColor:color}}/>)}</View>
      <Text style={[ui.section,{color:swatch.text}]}>{option.title}</Text><Text style={[ui.text,{color:swatch.text}]}>{option.detail}</Text><Text style={[ui.small,{color:swatch.text}]}>{option.layout}</Text>
      <PreviewButton quiet selected={selected} label={selected?'✓ Selected':'Use '+option.title} accessibilityLabel={'Use '+option.title} onPress={()=>void setDesign(option.id).catch(()=>{})} testID={'fg-design-'+option.id}
        surface={{backgroundColor:selected?swatch.selected:option.colors[1],borderColor:swatch.edge,textColor:swatch.text}}/>
    </Panel>;})}
    <PreviewButton quiet label="Done" onPress={()=>router.canGoBack()?router.back():router.replace('/settings')}/>
  </GuideScreen>;
}
const s=StyleSheet.create({hero:{borderRadius:24,padding:20,gap:8,overflow:'hidden'},line:{flexDirection:'row',gap:7,alignItems:'center'},row:{minHeight:52,flexDirection:'row',alignItems:'center',paddingHorizontal:12,paddingVertical:9,borderRadius:12,borderWidth:1,borderColor:p.frame,backgroundColor:p.paper,gap:12},open:{minHeight:44,minWidth:62,paddingHorizontal:10,alignItems:'center',justifyContent:'center',backgroundColor:'#FFFFFF',borderColor:p.purpleLine,borderWidth:1,borderRadius:12},openText:{color:'#383568',fontSize:14,fontWeight:'800'},external:{minHeight:44,flexDirection:'row',alignItems:'center',gap:6,flexWrap:'wrap'},link:{color:p.green,fontWeight:'700',textDecorationLine:'underline',fontSize:14}});
