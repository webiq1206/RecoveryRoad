import React from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Settings } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { previewStyles as ui } from './PreviewRecoveryUI';
import { reviewPalette as palette } from '../constants/reviewPalette';

export function FieldGuideTabHeader({caption,title}: {caption?:string;title:string}) {
  const router=useRouter();
  return <View testID="fg-main-tab-header" style={{gap:8}}>
    <View style={{minHeight:44,justifyContent:'center',paddingHorizontal:48}}>
      <View testID="fg-tab-brand" style={brand.row}>
        <Image source={require('../assets/images/app-icon.png')} resizeMode="contain" style={brand.icon} accessible={false}/>
        <Text style={brand.name}>RecoveryRoad</Text>
      </View>
    </View>
    <View style={{gap:4}}>
      {caption&&<Text style={ui.caption}>{caption}</Text>}
      <Text accessibilityRole="header" style={ui.hero}>{title}</Text>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Settings"
      onPress={()=>router.push('/settings')}
      style={({pressed})=>({position:'absolute',right:0,top:0,width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:15,
        borderWidth:1,borderColor:palette.frame,backgroundColor:palette.paper,opacity:pressed?.75:1})}>
      <Settings size={21} color={palette.purple}/>
    </Pressable>
  </View>;
}

const brand=StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,minHeight:30},
  icon:{width:28,height:28,borderRadius:7},
  name:{color:Platform.OS==='web'?'var(--fg-ink)':palette.ink,fontSize:17,lineHeight:23,fontWeight:'800',flexShrink:1},
});
