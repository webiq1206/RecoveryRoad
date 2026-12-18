import React, { useState } from 'react';
import { Linking, Platform, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GuideScreen, Panel } from '../components/FieldGuideUI';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useEngagement } from '../providers/EngagementProvider';
import { useNotifications } from '../providers/NotificationProvider';
import { useSubscription } from '../providers/SubscriptionProvider';

const reminderColors = {backgroundColor:'#F3FAFE',borderColor:'#BCD8E8',textColor:'#243B52'};
const apple = 'https://apps.apple.com/account/subscriptions';
const google = 'https://play.google.com/store/account/subscriptions';
const listing = {
  ios: 'https://apps.apple.com/us/app/recoveryroad-sobriety/id6764677522',
  android: 'https://play.google.com/store/apps/details?id=com.webiq.recoveryroad',
};

export default function SettingsAction() {
  const router = useRouter();
  const { action } = useLocalSearchParams<{ action: string }>();
  const { managementUrl, storePurchasesReady, restoreMutation } = useSubscription();
  const { isPermissionGranted, promptForNotificationPermission } = useNotifications();
  const { updateNotificationPrefs } = useEngagement();
  const [notice, setNotice] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [deviceSettings, setDeviceSettings] = useState(false);
  const [platform, setPlatform] = useState<'ios'|'android'|null>(null);
  const web = Platform.OS === 'web';
  const back = () => router.canGoBack() ? router.back() : router.replace('/settings');
  const open = (url: string) => {
    setNotice('');
    void Linking.openURL(url).catch(() => setNotice('Could not open the store. Try opening it directly.'));
  };
  const title = action === 'upgrade' ? 'Upgrade to Premium' : action === 'manage' ? 'Manage in store'
    : action === 'restore' ? 'Restore purchases' : action === 'notifications' ? 'Notification permissions' : 'Settings';
  async function allowNotifications() {
    setRequesting(true); setNotice('');
    try {
      if (await promptForNotificationPermission()) {
        updateNotificationPrefs({ enabled: true });
        setDeviceSettings(false);
        setNotice('Notifications are allowed and reminders are on.');
      } else {
        setDeviceSettings(true);
        setNotice('Notifications are still off. You can allow them in your device settings.');
      }
    } catch {
      setDeviceSettings(true); setNotice('Could not request permission. Check your device settings.');
    } finally { setRequesting(false); }
  }
  return <GuideScreen title={title} kicker="SETTINGS">
    {action === 'upgrade' && <Panel tone="violet" testID="fg-premium-preview">
      <Text style={ui.section}>Premium paywall preview</Text>
      <Text style={ui.text}>The mobile app opens the paywall for your device’s store. This browser preview cannot show live prices or take payments.</Text>
      <PreviewButton quiet testID="fg-premium-apple" label="App Store" selected={platform==='ios'} onPress={() => setPlatform('ios')}/>
      <PreviewButton quiet testID="fg-premium-google" label="Google Play" selected={platform==='android'} onPress={() => setPlatform('android')}/>
      {platform && <><Text style={ui.text}>On your phone, open RecoveryRoad → Settings → Upgrade to Premium to see the live plans.</Text>
        <PreviewButton testID="fg-premium-store" label={platform==='ios'?'View RecoveryRoad on the App Store':'View RecoveryRoad on Google Play'} onPress={()=>open(listing[platform])}/></>}
    </Panel>}
    {action === 'manage' && <Panel tone="ice">
      <Text style={ui.text}>Manage or cancel in the store where you subscribed. Use the same store account.</Text>
      {web ? <><PreviewButton label="Open App Store subscriptions" onPress={() => open(apple)} />
        <PreviewButton quiet label="Open Google Play subscriptions" onPress={() => open(google)} /></>
      : <PreviewButton label={Platform.OS === 'ios' ? 'Open App Store subscriptions' : 'Open Google Play subscriptions'}
          onPress={() => open(managementUrl ?? (Platform.OS === 'ios' ? apple : google))} />}
    </Panel>}
    {action === 'restore' && <Panel tone="ice">
      <Text style={ui.text}>{web ? 'This browser preview cannot restore purchases. In the mobile app, open Settings and choose Restore purchases using the same store account.'
        : 'Use the store account that originally bought Premium. Restoring does not start a new purchase.'}</Text>
      {!web && <PreviewButton label={restoreMutation.isPending ? 'Checking purchases…' : 'Restore purchases'} disabled={restoreMutation.isPending} onPress={() => {
        if (!storePurchasesReady) { setNotice('The store is not ready. Try again in a moment.'); return; }
        setNotice('');
        restoreMutation.mutate(undefined, {
          onSuccess: result => setNotice(result.restored ? 'Premium access restored.' : 'No active purchase found for this store account.'),
          onError: () => setNotice('Could not restore purchases. Check your connection and try again.'),
        });
      }} />}
    </Panel>}
    {action === 'notifications' && <Panel tone="mint" testID="fg-reminder-permission-card" surface={{backgroundColor:"#ECF7FD",borderColor:"#BCD8E8"}}>
      <Text style={[ui.text,{color:"#243B52"}]}>{web ? 'Reminder permissions are available in the RecoveryRoad mobile app, not in this browser preview.'
        : isPermissionGranted ? 'Your device allows RecoveryRoad to send notifications.'
        : 'Allow RecoveryRoad to send daily reminders. Your phone may show a permission prompt.'}</Text>
      {!web && !isPermissionGranted && <PreviewButton label={requesting ? 'Requesting permission…' : 'Allow notifications'}
        disabled={requesting} surface={reminderColors} onPress={() => void allowNotifications()} />}
      {!web && deviceSettings && <PreviewButton quiet label="Open device settings" surface={reminderColors}
        onPress={() => void Linking.openSettings().catch(() => setNotice('Open your phone’s Settings and find RecoveryRoad.'))} />}
    </Panel>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={ui.text}>{notice}</Text>}
    <PreviewButton quiet label="Back" surface={action==='notifications'?reminderColors:undefined} onPress={back} testID={action==="upgrade"?"fg-premium-back":undefined}/>
  </GuideScreen>;
}
