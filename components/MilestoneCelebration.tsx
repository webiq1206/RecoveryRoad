import React,{useEffect,useMemo,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Modal,Platform,ScrollView,StyleSheet,Text,View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg,{Circle,Path,Text as SvgText} from 'react-native-svg';
import {designOptions,useFieldDesign} from './FieldGuideUI';
import {PreviewButton} from './PreviewRecoveryUI';
import {milestoneLabel,type Milestone} from '../constants/fieldGuide';

const seenKey='rr_field_guide_v1:milestone-celebrated';
let queue: Promise<unknown> = Promise.resolve();
export function useMilestoneCelebration(active:boolean,milestone:Milestone|undefined) {
  const [shown,setShown]=useState<Milestone>();
  const id=milestone?.days;
  useEffect(()=>{
    if (!active || !id || !milestone) return;
    let cancelled=false;
    queue=queue.then(async()=>{
      const previous=Number(await AsyncStorage.getItem(seenKey)) || 0;
      if(cancelled || previous>=id) return;
      await AsyncStorage.setItem(seenKey,String(id));
      if(!cancelled) setShown(milestone);
    }).catch(()=>{ /* No repeated automatic pop-ups when device storage is unavailable. */ });
    return ()=>{cancelled=true;};
  // The canonical ID stays stable when the profile or screen redraws.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[active,id]);
  return {shown,close:()=>setShown(undefined)};
}
const colors=[
  {outer:'#F2D48B',inner:'#70441F',line:'#FFEFBA'},
  {outer:'#A6E5D4',inner:'#165F59',line:'#DDFFF4'},
  {outer:'#CEBFF4',inner:'#513976',line:'#F3EBFF'},
  {outer:'#AEDDF8',inner:'#244C78',line:'#E9F8FF'},
];
export function MilestoneBadge({milestone,size=39}:{milestone:Milestone;size?:number}) {
  const c=colors[(milestone.months??milestone.days)%colors.length];
  const count=milestone.months?(milestone.months%12===0?String(milestone.months/12)+'Y':String(milestone.months)+'M'):milestone.days===365?'1Y':String(milestone.days);
  return <View testID={`fg-earned-badge-${milestone.days}`} aria-hidden accessible={false} pointerEvents="none">
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Path d="M33 76 24 113 43 105 56 115 61 83 76 114 86 104 102 112 90 76Z" fill={c.outer} stroke={c.inner} strokeWidth={3} strokeLinejoin="round"/>
      <Circle cx="60" cy="52" r="47" fill={c.outer} stroke={c.line} strokeWidth={2}/>
      <Circle cx="60" cy="52" r="38" fill={c.inner} stroke={c.line} strokeWidth={2}/>
      <Path d="M60 23l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill={c.outer}/>
      <SvgText x="60" y="67" textAnchor="middle" fontWeight="800" fontSize={count.length>2?23:29} fill="#FFF">{count}</SvgText>
      <Path d="M48 75Q60 82 72 75" stroke={c.outer} strokeWidth={2} fill="none" strokeLinecap="round"/>
    </Svg>
  </View>;
}
const shades=['#F9D579','#F7AFCB','#AAEAF4','#B9A7FC','#96F0DA','#FFF3C8'];
function Confetti({playing}:{playing:boolean}){
  const phases=useMemo(()=>[new Animated.Value(0),new Animated.Value(0)],[]);
  useEffect(()=>{
    if(!playing)return;
    const loops=phases.map((phase,i)=>Animated.loop(Animated.sequence([
      Animated.delay(i*735),
      Animated.timing(phase,{toValue:1,duration:1650,easing:Easing.linear,useNativeDriver:Platform.OS!=='web',isInteraction:false}),
      Animated.timing(phase,{toValue:0,duration:0,useNativeDriver:Platform.OS!=='web',isInteraction:false}),
    ])));
    loops.forEach(loop=>loop.start());
    return ()=>{loops.forEach(loop=>loop.stop());phases.forEach(phase=>phase.setValue(0));};
  },[playing,phases]);
  if(!playing)return null;
  return <View accessible={false} aria-hidden pointerEvents="none" testID="fg-milestone-confetti" style={StyleSheet.absoluteFill}>
    {phases.flatMap((phase,g)=>Array.from({length:12},(_,i)=>{
      const a=(i+g*.45)/12*2*Math.PI, dx=Math.cos(a)*(102+(i%3)*14), dy=Math.sin(a)*(88+(i%3)*14);
      const anim=(outputRange:number[])=>phase.interpolate({inputRange:[0,.17,.72,1],outputRange});
      return <Animated.View key={g+'-'+i} style={{position:'absolute',top:'50%',left:'50%',width:i%3===0?8:6,height:i%3===0?8:11,borderRadius:i%3===0?4:2,
        backgroundColor:shades[(i+g)%shades.length],opacity:anim([0,.88,.7,0]),transform:[
          {translateX:anim([dx*.43,dx*.51,dx*.86,dx])},
          {translateY:anim([dy*.43,dy*.51,dy*.86,dy+10])},
          {rotate:phase.interpolate({inputRange:[0,1],outputRange:[(i*33)+'deg',(i*33+160)+'deg']})},
        ]}}/>;
    }))}
  </View>;
}
export function MilestoneCelebration({milestone,reachedDays,onClose}:{milestone:Milestone;reachedDays:number;onClose:()=>void}){
  const theme=useFieldDesign(), insets=useSafeAreaInsets();
  const swatch=designOptions.find(t=>t.id===theme)??designOptions[0];
  const light=theme==='original', ink=light?'#192F48':'#FFFFFF';
  const [reduce,setReduce]=useState(true),[paused,setPaused]=useState(false);
  useEffect(()=>{setPaused(false);const t=setTimeout(()=>setPaused(true),4200);return()=>clearTimeout(t);},[milestone.days]);
  useEffect(()=>{
    let active=true;
    if(Platform.OS==='web' && typeof window!=='undefined'){
      const media=window.matchMedia('(prefers-reduced-motion: reduce)');
      const sync=()=>setReduce(media.matches);
      sync();media.addEventListener('change',sync);
      return ()=>media.removeEventListener('change',sync);
    }
    void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduce(v);}).catch(()=>{});
    const update=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduce);
    return ()=>{active=false;update.remove();};
  },[]);
  return <Modal visible presentationStyle="fullScreen" animationType="none" onRequestClose={onClose}
    supportedOrientations={['portrait','landscape-left','landscape-right']}>
    <View testID="fg-milestone-celebration" accessibilityViewIsModal
      style={{flex:1,backgroundColor:swatch.colors[1],paddingHorizontal:Math.max(insets.left,insets.right,16)}}>
      <ScrollView contentContainerStyle={[s.content,{paddingTop:insets.top+24,paddingBottom:insets.bottom+24}]}>
        <Text style={[s.kicker,{color:ink}]}>MILESTONE REACHED</Text>
        <Text accessibilityRole="header" style={[s.title,{color:ink}]}>{milestoneLabel(milestone,reachedDays)}</Text>
        <Text style={[s.message,{color:ink}]}>{milestone.days===1
          ? 'You took the first step. Take a breath and give yourself credit for starting. For today, one small step is enough.'
          : 'You made it here one day at a time. Take a moment to be proud of what it took, then bring that same care to your next step.'}</Text>
        <View style={s.stage}><Confetti playing={!reduce&&!paused}/><MilestoneBadge milestone={milestone} size={164}/></View>
        <PreviewButton quiet whiteChoice label="Back to Progress" testID="fg-celebration-close" onPress={onClose}/>
      </ScrollView>
    </View>
  </Modal>;
}
const s=StyleSheet.create({
  content:{alignItems:'center',gap:12,maxWidth:560,width:'100%',alignSelf:'center'},
  kicker:{fontSize:13,lineHeight:18,letterSpacing:2,fontWeight:'800',textAlign:'center'},
  title:{fontSize:32,lineHeight:38,fontWeight:'800',textAlign:'center'},
  message:{fontSize:17,lineHeight:25,textAlign:'center',maxWidth:440},
  stage:{width:'100%',height:237,alignItems:'center',justifyContent:'center',overflow:'hidden'},
});
