import React,{useEffect,useState} from 'react';
import {Image,Text} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useRouter} from 'expo-router';
import {GuideRow,Panel,whiteGuideSurface} from './FieldGuideUI';
import {PreviewButton, previewStyles as ui} from './PreviewRecoveryUI';
import {getLocalDateKey} from '../utils/checkInDate';
import {loadMyWhy,MY_WHY_LABEL,MY_WHY_PHOTO_PREFIX,selectMyWhy,updateMyWhy,useMyWhy,type WhyReminder} from '../stores/useMyWhyStore';

export function useMyWhyData(){
  const data=useMyWhy(x=>x.data), ready=useMyWhy(x=>x.ready);
  const [error,setError]=useState('');
  useEffect(()=>{void loadMyWhy().catch(()=>setError('Could not load your reminders.'));},[]);
  return {data,ready,error};
}
export function WhyPhoto({id}:{id:string}){
  const [src,setSrc]=useState<string|null>(null);
  useEffect(()=>{let current=true;setSrc(null);void AsyncStorage.getItem(MY_WHY_PHOTO_PREFIX+id).then(x=>{if(current)setSrc(x);}).catch(()=>{});return()=>{current=false;};},[id]);
  return src?<Image accessibilityLabel="Your private reminder photo" source={{uri:src}} style={{width:'100%',height:160,borderRadius:14}} resizeMode="contain"/>:null;
}
export function WhyDisplay({reminder,showPhoto=true}:{reminder:WhyReminder;showPhoto?:boolean}){
  return <>{reminder.photo&&showPhoto&&<WhyPhoto id={reminder.id}/>}
    {reminder.text?<Text style={ui.text}>{reminder.text}</Text>:!showPhoto?<Text style={ui.small}>Your photo is hidden here.</Text>:null}</>;
}
export function MyWhyToday(){
  const router=useRouter(),{data,ready,error}=useMyWhyData();
  const [day,setDay]=useState(getLocalDateKey);
  useEffect(()=>{const tick=setInterval(()=>setDay(getLocalDateKey()),30000);return()=>clearInterval(tick);},[]);
  const reminder=selectMyWhy(data,day,true);
  return <Panel testID="fg-my-why-today" tone="ice">
    <Text accessibilityRole="header" style={ui.section}>{MY_WHY_LABEL}</Text>
    {error?<Text style={ui.error}>{error}</Text>:reminder?<WhyDisplay reminder={reminder} showPhoto={!data.hidePhoto}/>:<Text style={ui.text}>A private reminder you can come back to on a hard day.</Text>}
    <PreviewButton quiet whiteChoice label={reminder?'Open '+MY_WHY_LABEL:'Add '+MY_WHY_LABEL} onPress={()=>router.push('/my-why')} disabled={!ready}/>
  </Panel>;
}
export function MyWhyFirstPledge(){
  const router=useRouter(),{data,ready}=useMyWhyData();
  const [show,setShow]=useState(false),[error,setError]=useState('');
  useEffect(()=>{
    if(!ready||data.invited||data.entries.length){setShow(false);return;}
    setShow(true);
  },[ready,data.invited,data.entries.length]);
  const close=(add:boolean)=>{void updateMyWhy(x=>({...x,invited:true})).then(()=>{if(add)router.push('/my-why');}).catch(()=>setError('Could not save that choice.'));};
  return show?<Panel surface={whiteGuideSurface}>
    <Text style={ui.section}>What’s one thing you want to remember on a hard day?</Text>
    <Text style={ui.text}>Write one sentence, add a photo, or come back later.</Text>
    <PreviewButton label={'Add '+MY_WHY_LABEL} onPress={()=>close(true)}/>
    <PreviewButton quiet label="Maybe later" onPress={()=>close(false)}/>
    {!!error&&<Text style={ui.error}>{error}</Text>}
  </Panel>:null;
}
export function MyWhyShortcut({from}:{from:'urge'|'slip'}){
  const router=useRouter();
  return <GuideRow surface={whiteGuideSurface} title={(from==='urge'?'See ':'Revisit ')+MY_WHY_LABEL}
    onPress={()=>router.push({pathname:'/my-why',params:{view:'reminder',from}})}/>;
}
