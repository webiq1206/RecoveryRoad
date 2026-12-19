import { useSubscription } from '../providers/SubscriptionProvider';
import { PlanLink } from '../components/PlanTools';
import {canAddReminder} from '../utils/recoveryAccess';
import { File, Paths } from 'expo-file-system';

// Only clean temporary copies in our sandbox. Leave the original photo untouched.
function discardTemp(uri?: string) {
  if (Platform.OS === 'web' || !uri) return;
  try {
    const file = new File(uri);
    if (file.uri.startsWith(Paths.cache.uri.replace(/\/$/, '') + '/') && file.exists) file.delete();
  } catch { /* OS-managed cache may already have been evicted. */ }
}
import React,{useState} from 'react';
import {Image,Platform,Text,TextInput,View} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {randomUUID} from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import {ImageManipulator,SaveFormat} from 'expo-image-manipulator';
import {GuideScreen,GuideRow,Panel,whiteGuideSurface} from '../components/FieldGuideUI';
import {PreviewButton,previewStyles as ui} from '../components/PreviewRecoveryUI';
import {useMyWhyData,WhyDisplay} from '../components/MyWhy';
import {MY_WHY_LABEL,selectMyWhy,updateMyWhy,useMyWhy,type WhyReminder} from '../stores/useMyWhyStore';
import {getLocalDateKey} from '../utils/checkInDate';

const whiteField={backgroundColor:'#FFFFFF',color:'#000000',minHeight:100,textAlignVertical:'top' as const};


export default function MyWhyScreen(){
  const params=useLocalSearchParams<{view?:string;id?:string;from?:string}>();
  return <MyWhyView key={(params.view??'home')+':'+(params.id??'')} {...params}/>;
}
function MyWhyView({view='home',id,from}:{view?:string;id?:string;from?:string}){
  const router=useRouter();
  const {data,ready,error:loadError}=useMyWhyData();
  const {isPremium}=useSubscription();
  const current=data.entries.find(x=>x.id===id);
  const allowed=(kind:'text'|'photo',entries=data.entries)=>canAddReminder(isPremium,entries,kind,!!current?.[kind]);
  const [text,setText]=useState(current?.text??'');
  const [photo,setPhoto]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [removing,setRemoving]=useState(false);
  const [editing,setEditing]=useState(false);
  const go=(v:string,selected?:string)=>router.push({pathname:'/my-why',params:{view:v,...(selected?{id:selected}:{})}});
  const back=()=>{
    if(router.canGoBack())router.back();
    else if(from==='urge'||from==='slip')router.replace({pathname:'/recovery-guide',params:{id:from==='urge'?'urge':'stumble'}});
    else if(view==='home')router.replace('/(tabs)/journal');
    else router.replace('/my-why');
  };
  async function run(fn:()=>Promise<void>){
    if(busy)return;setBusy(true);setError('');try{await fn();}catch(e){setError(e instanceof Error?e.message:'Could not complete that action.');}finally{setBusy(false);}
  }
  async function pick(camera:boolean){

    if(!allowed('photo',useMyWhy.getState().data.entries))return;
    if(camera&&Platform.OS!=='web'){
      const permission=await ImagePicker.requestCameraPermissionsAsync();
      if(!permission.granted)throw new Error('Camera access wasn’t granted. Use Choose From Library or allow camera access in device settings.');
    }
    // The system picker grants access only to the selected media on supported devices.
    const settings:ImagePicker.ImagePickerOptions={mediaTypes:['images'],allowsMultipleSelection:false,exif:false,quality:1};
    const result=camera?await ImagePicker.launchCameraAsync(settings):await ImagePicker.launchImageLibraryAsync(settings);
    if(result.canceled)return;
    const asset=result.assets[0];if(!asset)throw new Error('No photo was selected.');
    let temporary: string | undefined;
    try {
      if(asset.fileSize&&asset.fileSize>30*1024*1024)throw new Error('Choose a photo smaller than 30 MB.');
      const ctx=ImageManipulator.manipulate(asset.uri);
      if(Math.max(asset.width,asset.height)>900)ctx.resize(asset.width>=asset.height?{width:900}:{height:900});
      const rendered=await ctx.renderAsync();
      const image=await rendered.saveAsync({format:SaveFormat.JPEG,compress:0.64,base64:true});
      temporary=image.uri;
      if(!image.base64||image.base64.length>380000)throw new Error('Could not save that photo. Try a smaller one.');
      setPhoto('data:image/jpeg;base64,'+image.base64);
    } finally {
      discardTemp(temporary);
      discardTemp(asset.uri);
    }
  }
  function saveText(){
    const value=text.trim();if(!value)return;
    const rid=current?.id??randomUUID();
    void run(async()=>{await updateMyWhy(x=>{if(!allowed('text',x.entries))throw new Error('Free includes one statement. Edit it or choose Premium.');return {...x,entries:current?x.entries.map(e=>e.id===rid?{...e,text:value}:e):[...x.entries,{id:rid,text:value}]};});back();});
  }
  function savePhoto(){
    if(!photo)return;
    const rid=randomUUID();
    void run(async()=>{
      await updateMyWhy(x=>{
        if(!allowed('photo',x.entries))throw new Error('Free includes one photo. Edit your existing reminder or choose Premium.');
        return {...x,pinned:x.pinned===current?.id&&current?rid:x.pinned,entries:current?x.entries.map(e=>e.id===current.id?{...e,id:rid,photo:true}:e):[...x.entries,{id:rid,photo:true}]};
      },{id:rid,data:photo},current?.photo?current.id:undefined);back();
    });
  }
  function remove(kind:'text'|'photo'){
    if(!current)return;
    void run(async()=>{
      await updateMyWhy(x=>{
        const entries=x.entries.flatMap(e=>{
          if(e.id!==current.id)return [e];
          const remaining=kind==='text'?{...e,text:undefined}:{...e,photo:undefined};
          return remaining.text||remaining.photo?[remaining]:[];
        });
        return {...x,entries,pinned:entries.some(e=>e.id===x.pinned)?x.pinned:undefined};
      },undefined,kind==='photo'?current.id:undefined);back();
    });
  }
  function reorder(reminder:WhyReminder,by:number){
    void run(()=>updateMyWhy(x=>{
      const entries=[...x.entries], at=entries.findIndex(e=>e.id===reminder.id), to=at+by;
      if(at<0||to<0||to>=entries.length)return x;
      [entries[at],entries[to]]=[entries[to],entries[at]];return {...x,entries};
    }));
  }
  const isText=view==='text', isPhoto=view==='photo', isEdit=view==='edit', isList=view==='text-list'||view==='photo-list';
  if(ready&&((isPhoto&&!allowed('photo'))||(isText&&!allowed('text'))))return <GuideScreen title={MY_WHY_LABEL}>
    <Panel><Text style={ui.text}>Free includes one photo and one statement. Change either at any time. Premium lets you add more.</Text>
      <PreviewButton quiet label="Edit reminders" onPress={()=>go('edit')}/><PlanLink/></Panel></GuideScreen>;
  const title=isText?'Remind yourself why you’re doing this...':isPhoto?'Add a photo':isEdit?'Edit Reminders':view==='text-list'?'Text reminders':view==='photo-list'?'Photo reminders':MY_WHY_LABEL;
  const reminder=selectMyWhy(data,getLocalDateKey(),false);
  return <GuideScreen title={title} kicker={MY_WHY_LABEL.toUpperCase()} toolTone={from==='urge'?'urge':'newYou'}>
    {(loadError||error)&&<Text accessibilityLiveRegion="polite" style={ui.error}>{loadError||error}</Text>}
    {!ready?<Text style={ui.text}>Loading private reminders…</Text>:view==='reminder'?<Panel surface={whiteGuideSurface}>
      {reminder?<WhyDisplay reminder={reminder}/>:<><Text style={ui.text}>You can add a personal reminder whenever you’re ready.</Text><PreviewButton quiet label={'Add '+MY_WHY_LABEL} onPress={()=>go('home')}/></>}
    </Panel>:isText?<Panel surface={whiteGuideSurface}>
      <Text style={ui.section}>I want to remember</Text>
      <TextInput accessibilityLabel="I want to remember" placeholder="Write a sentence or two" placeholderTextColor="#536273" multiline maxLength={1500} style={[ui.field,whiteField]} value={text} onChangeText={setText}/>
      <PreviewButton label="Save text reminder" disabled={busy||!text.trim()} onPress={saveText}/>
      {!current&&<Text style={ui.small}>For example: “I want to be more present with the people I love.”</Text>}
    </Panel>:isPhoto?<Panel surface={whiteGuideSurface}>
      <Text style={ui.text}>Choose one picture. RecoveryRoad keeps its copy on this device.</Text>
      <PreviewButton quiet whiteChoice label="Take New Photo" disabled={busy} onPress={()=>void run(()=>pick(true))}/>
      <PreviewButton quiet whiteChoice label="Choose From Library" disabled={busy} onPress={()=>void run(()=>pick(false))}/>
      {photo?<><Image accessibilityLabel="Selected reminder photo" source={{uri:photo}} style={{height:176,width:'100%'}} resizeMode="contain"/>
      <PreviewButton label="Save photo reminder" disabled={busy} onPress={savePhoto}/></>:current?.photo?<WhyDisplay reminder={current}/>:null}
    </Panel>:isEdit?<Panel surface={whiteGuideSurface}>
      <GuideRow title="Text" surface={whiteGuideSurface} onPress={()=>go('text-list')}/>
      <GuideRow title="Photo" surface={whiteGuideSurface} onPress={()=>go('photo-list')}/>
    </Panel>:isList?<>{data.entries.filter(x=>view==='text-list'?!!x.text:!!x.photo).map(x=><Panel key={x.id} surface={whiteGuideSurface}>
      <WhyDisplay reminder={view==='text-list'?{...x,photo:false}:{...x,text:undefined}}/>
      <PreviewButton quiet label="Edit reminder" onPress={()=>go(view==='text-list'?'text':'photo',x.id)}/>
      <PreviewButton quiet label={data.pinned===x.id?'Unpin reminder':'Pin reminder'} disabled={busy} onPress={()=>void run(()=>updateMyWhy(d=>({...d,pinned:d.pinned===x.id?undefined:x.id})))}/>
    </Panel>)}{!data.entries.some(x=>view==='text-list'?!!x.text:!!x.photo)&&<Text style={ui.text}>No reminders of this type yet.</Text>}</>:<>
      <Panel surface={whiteGuideSurface}>
        <Text style={ui.section}>Add a reminder</Text>
        <GuideRow title="Text" surface={whiteGuideSurface} onPress={()=>go('text')}/>
        <GuideRow title="Photo" surface={whiteGuideSurface} onPress={()=>go('photo')}/>
        <GuideRow title="Edit Reminders" surface={whiteGuideSurface} onPress={()=>go('edit')}/>
      </Panel>
      <Panel tone="ice"><Text style={ui.section}>Today</Text>
        <PreviewButton quiet whiteChoice label="Keep a favorite pinned" selected={!data.rotate} disabled={busy} onPress={()=>void run(()=>updateMyWhy(x=>({...x,rotate:false})))}/>
        <PreviewButton quiet whiteChoice label="Rotate daily" selected={data.rotate} disabled={busy} onPress={()=>void run(()=>updateMyWhy(x=>({...x,rotate:true})))}/>
        <PreviewButton quiet whiteChoice label="Hide photo on Today" selected={data.hidePhoto} disabled={busy} onPress={()=>void run(()=>updateMyWhy(x=>({...x,hidePhoto:!x.hidePhoto})))}/>
      </Panel>
      {data.entries.length>0&&<Panel surface={whiteGuideSurface}>
        <PreviewButton quiet label={editing?'Done reordering':'Reorder reminders'} onPress={()=>setEditing(x=>!x)}/>
        {data.entries.map((x,i)=><View key={x.id} style={{gap:8,paddingVertical:8}}><WhyDisplay reminder={x}/>
          {editing&&<><PreviewButton quiet label={'Move reminder '+(i+1)+' up'} disabled={!i||busy} onPress={()=>reorder(x,-1)}/>
          <PreviewButton quiet label={'Move reminder '+(i+1)+' down'} disabled={i===data.entries.length-1||busy} onPress={()=>reorder(x,1)}/></>}
        </View>)}
      </Panel>}
    </>}
    {current&&(isPhoto||isText)&&(removing?<Panel surface={whiteGuideSurface}>
      <Text style={ui.text}>Remove this {isPhoto?'photo':'text'} from RecoveryRoad?</Text>
      <PreviewButton label="Remove reminder" disabled={busy} onPress={()=>remove(isPhoto?'photo':'text')}/>
      <PreviewButton quiet label="Keep reminder" onPress={()=>setRemoving(false)}/>
    </Panel>:<PreviewButton quiet label="Delete reminder" disabled={busy} onPress={()=>setRemoving(true)}/>)}
    <PreviewButton quiet whiteChoice label={from==='urge'?'Back to Urge Suppressor':from==='slip'?'Back to next steps':'Back'} onPress={back} disabled={busy}/>
  </GuideScreen>;
}
