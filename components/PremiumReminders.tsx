import React,{useEffect,useState} from 'react';
import {AppState,Platform,Text,TextInput,View} from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import {useEngagement} from '../providers/EngagementProvider';
import {useNotifications} from '../providers/NotificationProvider';
import {useSubscription} from '../providers/SubscriptionProvider';
import {registerAccountDeletionResetHandler} from '../core/accountDeletionReset';
import {NOTIFICATION_CHANNEL_CONFIG} from '../constants/notifications';
import {normalizeDailyCheckInTime,displayDailyCheckInTime} from '../utils/dailyCheckInReminder';
import {PreviewButton,previewStyles as ui} from './PreviewRecoveryUI';
import {useRouter} from 'expo-router';

const trialId='rr-plan-reminder-v1', partnerId='rr-partner-reminder-v1';
let queue=Promise.resolve();
const mobile=Platform.OS!=='web' && Constants.executionEnvironment!=='storeClient';
const cancel=(id:string)=>Notifications.cancelScheduledNotificationAsync(id);

export function PremiumReminders() {
  const {notificationPreferences:p,isLoading}=useEngagement();
  const {state,isPermissionGranted,isLoading:loading}=useNotifications();
  const {isPremium,trialEnd,subscription,isLoading:checking}=useSubscription();
  const enabled=!!p?.enabled && isPermissionGranted;
  const time=p?.partnerTime;
  const pausedUntil=Date.parse(state.frequency.pausedUntil)||0;
  useEffect(()=>{
    if(!mobile)return;
    return registerAccountDeletionResetHandler(async()=>{
      queue=queue.catch(()=>{}).then(async()=>{await Promise.all((await Notifications.getAllScheduledNotificationsAsync()).filter(r=>r.identifier===trialId||r.identifier.startsWith(partnerId+"-")).map(r=>cancel(r.identifier)));});
      await queue.catch(()=>{});
    });
  },[]);
  useEffect(()=>{
    if(!mobile||isLoading||loading||checking)return;
    let live=true;
    const sync=()=>{
      queue=queue.catch(()=>{}).then(async()=>{
        if(!live)return;
        const pending=await Notifications.getAllScheduledNotificationsAsync();
        if(!live)return;
        const now=Date.now();
        const expiry=Date.parse(subscription.expiresAt??'')||Infinity;
        const trialAt=Date.parse(trialEnd??'')-2*86400000;
        const partnerTime=normalizeDailyCheckInTime(time??'');
        // No partner identity, private habit or health data goes into a notification.
        const targets=new Map<string,{at:number;body:string}>();
        if(enabled&&isPremium){
          if(trialAt>Math.max(now,pausedUntil))targets.set(trialId,{at:trialAt,body:'Your free trial ends in two days. Review your plan in Settings.'});
          if(partnerTime){
            const [hour,minute]=partnerTime.split(':').map(Number);
            for(let i=0;i<14;i++){
              const d=new Date(now);
              d.setDate(d.getDate()+i);d.setHours(hour,minute,0,0);
              if(+d>Math.max(now,pausedUntil)&&+d<expiry)
                targets.set(partnerId+'-'+(+d),{at:+d,body:'Take a moment to check in with someone you trust.'});
            }
          }
        }
        for(const request of pending){
          if(!live)return;
          const id=request.identifier;
          if(id!==trialId&&!id.startsWith(partnerId+'-'))continue;
          if(targets.has(id)&&targets.get(id)?.at===request.content.data?.scheduledFor)targets.delete(id);
          else await cancel(id);
        }
        for(const [id,{at,body}] of targets){
          if(!live)return;
          await Notifications.scheduleNotificationAsync({
            identifier:id,content:{title:'RecoveryRoad',body,sound:false,data:{scheduledFor:at}},
            trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:new Date(at),channelId:NOTIFICATION_CHANNEL_CONFIG.id},
          });
        }
      }).catch(()=>{});
    };
    sync();
    const listener=AppState.addEventListener('change',s=>{if(s==='active')sync();});
    return ()=>{live=false;listener.remove();};
  },[time,enabled,checking,isLoading,loading,isPremium,trialEnd,pausedUntil,subscription.expiresAt]);
  return null;
}

export function PartnerReminder(){
  const router=useRouter();
  const {notificationPreferences:p,updateNotificationPrefs}=useEngagement();
  const {isPermissionGranted}=useNotifications();
  const [draft,setDraft]=useState('');
  const active=p?.partnerTime;
  const time=normalizeDailyCheckInTime(draft);
  return <View style={ui.card}>
    <Text style={ui.section}>Partner check-in reminder</Text>
    <Text style={ui.small}>Your device reminds you to reach out. No messages are sent. Reminders are scheduled up to two weeks ahead when you open the app.</Text>
    {active && <PreviewButton quiet label={'Turn off '+displayDailyCheckInTime(active)+' reminder'} onPress={()=>updateNotificationPrefs({partnerTime:''})}/>}
    {mobile&&p?.enabled&&isPermissionGranted ? <>
      <TextInput style={ui.field} placeholder="6:00 PM" accessibilityLabel="Daily partner reminder" value={draft} onChangeText={setDraft}/>
      <PreviewButton label="Save daily partner reminder" disabled={!time} onPress={()=>{if(time)updateNotificationPrefs({partnerTime:time});setDraft('');}}/>
    </> : <PreviewButton quiet label="Check notification settings" onPress={()=>router.push('/settings')}/>}
  </View>;
}
