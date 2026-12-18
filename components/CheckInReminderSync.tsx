import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { useEngagement } from '../providers/EngagementProvider';
import { useNotifications } from '../providers/NotificationProvider';
import { NOTIFICATION_CHANNEL_CONFIG } from '../constants/notifications';
import { DEFAULT_DAILY_CHECK_IN_TIME, normalizeDailyCheckInTime } from '../utils/dailyCheckInReminder';
import { cancelScheduledCheckInWindowReminders } from '../utils/syncCheckInWindowReminders';

const id='recoveryroad-daily-check-in-v1';
let queue=Promise.resolve();
export function CheckInReminderSync() {
  const {notificationPreferences,isLoading:engagementLoading}=useEngagement();
  const {isPermissionGranted,isLoading:notificationLoading,state}=useNotifications();
  const enabled=!!notificationPreferences?.enabled&&!!notificationPreferences.morningCheckin&&isPermissionGranted;
  const time=normalizeDailyCheckInTime(notificationPreferences?.dailyCheckInTime??'')??DEFAULT_DAILY_CHECK_IN_TIME;
  const pausedUntil=Date.parse(state.frequency.pausedUntil)||0;
  useEffect(()=>{
    if(Platform.OS==='web'||Constants.executionEnvironment==='storeClient') return;
    void cancelScheduledCheckInWindowReminders();
  },[]);
  useEffect(()=>{
    if(Platform.OS==='web'||Constants.executionEnvironment==='storeClient'||engagementLoading||notificationLoading) return;
    let current=true;
    const sync=()=>{
      queue=queue.catch(()=>{}).then(async()=>{
        if (!current) return;
        const pending=(await Notifications.getAllScheduledNotificationsAsync()).find(req=>req.identifier===id);
        if (!current) return;
        const shouldSchedule=enabled&&Date.now()>=pausedUntil;
        if (shouldSchedule&&pending?.content.data?.reminderTime===time) return;
        if (pending) await Notifications.cancelScheduledNotificationAsync(id);
        if (!current||!shouldSchedule) return;
        const [hour,minute]=time.split(':').map(Number);
        await Notifications.scheduleNotificationAsync({
          identifier:id,
          content:{title:'Daily check-in',body:'Take a moment to check in with yourself in RecoveryRoad.',sound:false,data:{reminderTime:time}},
          trigger:{type:Notifications.SchedulableTriggerInputTypes.DAILY,hour,minute,channelId:NOTIFICATION_CHANNEL_CONFIG.id},
        });
      }).catch(e=>console.warn('[Daily check-in reminder] Could not update schedule',e));
    };
    sync();
    const sub=AppState.addEventListener('change',s=>{if(s==='active')sync();});
    const wait=pausedUntil-Date.now();
    const timer=wait>0&&wait<2147483646?setTimeout(sync,wait+1):undefined;
    return ()=>{current=false;sub.remove();if(timer!==undefined)clearTimeout(timer);};
  },[enabled,time,pausedUntil,engagementLoading,notificationLoading]);
  return null;
}
