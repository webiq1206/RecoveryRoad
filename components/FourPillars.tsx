import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useRouter} from 'expo-router';
import {Compass, Heart, Leaf, Sparkles} from 'lucide-react-native';
import {GuideOpenButton, GuideScreen} from './FieldGuideUI';

const pillars = [
  {id:'inspiration', title:'Inspiration', icon:Sparkles, tint:'#E5E3F8', accent:'#503C82',
    tagline:'Discover what’s possible.',
    idea:'A different future doesn’t have to feel close to be worth imagining. Picture one ordinary thing you’d like to enjoy more.',
    question:'What would I like an ordinary day to feel like?'},
  {id:'motivation', title:'Motivation', icon:Compass, tint:'#DFEDF7', accent:'#264D78',
    tagline:'Remember why you started.',
    idea:'Motivation comes and goes. On a hard day, remembering one personal reason for change can matter more than feeling ready.',
    question:'What am I making more room for in my life?'},
  {id:'discipline', title:'Discipline', icon:Leaf, tint:'#D9F0EA', accent:'#23604C',
    tagline:'Small actions. Lasting change.',
    idea:'Discipline isn’t about being hard on yourself. Making one helpful choice easier to repeat can take some pressure off tomorrow.',
    question:'What’s one small choice I can make easier today?'},
  {id:'compassion', title:'Self-Compassion', icon:Heart, tint:'#F8E6EA', accent:'#823D57',
    tagline:'Be someone you can count on.',
    idea:'You can take responsibility without tearing yourself down. A hard moment doesn’t erase the progress you’ve already made.',
    question:'What would I say to a friend having the same kind of day?'},
] as const;

export function FourPillarsCard() {
  const router = useRouter();
  return <View testID="fg-four-pillars-card" style={s.feature}>
    <View style={s.swatches} aria-hidden>
      {pillars.map(p => <View key={p.id} style={[s.swatch,{backgroundColor:p.tint}]}/>)}
    </View>
    <View style={s.featureRow}>
      <View style={s.titleGroup}>
        <Text accessibilityRole="header" style={s.featureTitle}>The Four Pillars</Text>
        <Text style={s.featureBody}>Four ways to think about recovery. Start with what speaks to you today.</Text>
      </View>
      <GuideOpenButton title="The Four Pillars" textColor="#173451"
        onPress={() => router.push({pathname:'/recovery-guide',params:{id:'four-pillars'}})}/>
    </View>
  </View>;
}

export function FourPillarsReading() {
  return <GuideScreen title="The Four Pillars" kicker="ONE DAY AT A TIME"
    subtitle="Recovery can ask for different things on different days. Take what helps today. There’s nothing to fill out or save.">
    {pillars.map(p => <View key={p.id} testID={'pillar-reflection-'+p.id} style={[s.panel,{backgroundColor:p.tint,borderColor:p.accent+'35'}]}>
      <View style={s.panelHeader}>
        <View style={[s.icon,{backgroundColor:p.accent}]} aria-hidden><p.icon size={19} color="#FFFFFF"/></View>
        <View style={s.titleGroup}>
          <Text accessibilityRole="header" style={[s.title,{color:p.accent}]}>{p.title}</Text>
          <Text style={s.tagline}>{p.tagline}</Text>
        </View>
      </View>
      <Text style={s.body}>{p.idea}</Text>
      <View style={s.question}>
        <Text style={[s.overline,{color:p.accent}]}>SOMETHING TO THINK ABOUT</Text>
        <Text style={s.questionText}>{p.question}</Text>
      </View>
    </View>)}
  </GuideScreen>;
}

const s=StyleSheet.create({
  feature:{backgroundColor:'#173451',borderColor:'#244863',borderWidth:1,borderRadius:24,padding:19,gap:8},
  featureRow:{flexDirection:'row',alignItems:'center',gap:12},
  featureTitle:{color:'#FFFFFF',fontSize:24,lineHeight:30,fontWeight:'800'},
  featureBody:{color:'#E2EEF9',fontSize:15,lineHeight:22,marginBottom:3},
  swatches:{flexDirection:'row',gap:5,alignItems:'center',marginBottom:2},
  swatch:{height:5,width:22,borderRadius:5},
  panel:{borderWidth:1,borderRadius:22,padding:16,gap:12},
  panelHeader:{flexDirection:'row',alignItems:'center',gap:10},
  icon:{height:41,width:41,borderRadius:13,alignItems:'center',justifyContent:'center'},
  titleGroup:{flex:1,gap:1},
  title:{fontSize:21,lineHeight:26,fontWeight:'800'},
  tagline:{fontSize:14,lineHeight:20,color:'#233D58',fontWeight:'700'},
  body:{color:'#192F48',fontSize:15,lineHeight:23},
  question:{backgroundColor:'#FFFFFF',padding:12,borderRadius:13,gap:4},
  overline:{fontSize:11,lineHeight:16,letterSpacing:1,fontWeight:'800'},
  questionText:{color:'#192F48',fontSize:15,lineHeight:22,fontWeight:'700'},
});
