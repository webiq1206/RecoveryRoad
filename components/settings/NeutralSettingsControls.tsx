import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown, ChevronRight } from 'lucide-react-native';
import Colors from '../../constants/colors';

export const neutralSettingSurface = { backgroundColor: Colors.white, borderColor: '#D7DCE2' };

export function SettingsChoice({label,onPress,selected,disabled,testID}:{
  label:string; onPress:()=>void; selected?:boolean; disabled?:boolean; testID?:string;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected,disabled}} disabled={disabled} onPress={onPress}
    {...(Platform.OS === 'web' && selected !== undefined ? { 'aria-pressed': selected } : {})}
    testID={testID} style={({pressed})=>[s.choice, selected&&s.selected, (pressed||disabled)&&s.muted]}>
    <Text style={s.choiceText}>{label}</Text>
  </Pressable>;
}

export function SettingsDisclosure({title,summary,children,testID}:{
  title:string; summary?:string; children:React.ReactNode; testID:string;
}) {
  const [expanded,setExpanded]=useState(false);
  const Arrow=expanded?ChevronDown:ChevronRight;
  return <View style={s.card}>
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={summary}
      accessibilityState={{expanded}} {...(Platform.OS === 'web' ? {'aria-expanded':expanded} : {})} onPress={()=>setExpanded(!expanded)} testID={testID} style={s.disclosure}>
      <View style={s.heading}><Text style={s.title}>{title}</Text>
        {summary&&<Text style={s.summary} numberOfLines={1}>{summary}</Text>}
      </View>
      <Arrow color={Colors.textMuted} size={18}/>
    </Pressable>
    {expanded&&<View style={s.body} testID={testID+'-body'}>{children}</View>}
  </View>;
}

const s=StyleSheet.create({
  card:{...neutralSettingSurface,borderWidth:1,borderRadius:14,marginBottom:8},
  disclosure:{flexDirection:'row',gap:12,alignItems:'center',minHeight:54,padding:14},
  heading:{flex:1,gap:2},
  title:{fontWeight:'700',fontSize:16,color:Colors.text},
  summary:{fontSize:13,color:Colors.textSecondary},
  body:{padding:14,gap:10,borderTopWidth:1,borderTopColor:neutralSettingSurface.borderColor},
  choice:{...neutralSettingSurface,borderWidth:1,borderRadius:10,minHeight:44,paddingHorizontal:12,paddingVertical:8,justifyContent:'center',alignItems:'center'},
  choiceText:{fontSize:14,fontWeight:'700',color:Colors.text},
  selected:{borderColor:'#364454',backgroundColor:'#F1F3F5',borderWidth:2},
  muted:{opacity:.55},
});
