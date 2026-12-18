import React, { useRef, useState } from 'react';
import { Linking, Platform, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { GuideScreen, Panel } from '../components/FieldGuideUI';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useAppMeta } from '../core/domains/useAppMeta';
import { useSubscription } from '../providers/SubscriptionProvider';
import {
  formatClearLocalDiagnosticsMessage,
  formatRemoveAllAppDataDetailsMessage,
  subscriptionStoreNameForPlatform,
} from '../core/accountDeletionCopy';

export default function SettingsDataScreen() {
  const { action } = useLocalSearchParams<{ action: string }>();
  const router = useRouter();
  const query = useQueryClient();
  const { resetAllData, clearDiagnosticsCaches } = useAppMeta();
  const { isPremium, managementUrl } = useSubscription();
  const kind = action === 'erase' || action === 'diagnostics' ? action : null;
  const [confirmation, setConfirmation] = useState<typeof kind>(null);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);
  const erase = kind === 'erase';
  const title = erase ? 'Remove all app data' : 'Reset Local Diagnostics';
  const store = isPremium ? subscriptionStoreNameForPlatform(Platform.OS) : null;
  const manage = managementUrl ?? (Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions'
    : Platform.OS === 'android' ? 'https://play.google.com/store/account/subscriptions' : null);

  const close = () => router.canGoBack() ? router.back() : router.replace('/settings');
  async function confirm() {
    if (!kind || confirmation !== kind || running.current || finished) return;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      if (erase) {
        await resetAllData();
        query.clear();
        router.replace('/welcome');
      } else {
        await clearDiagnosticsCaches();
        await Promise.all(['audit_log', 'behavioral_notifications', 'retention', 'stageDetection', 'riskPrediction']
          .map(key => query.invalidateQueries({ queryKey: [key] })));
        setFinished(true);
      }
      setConfirmation(null);
    } catch {
      setError('The action did not finish. Review your data before trying again.');
    } finally {
      setBusy(false);
      running.current = false;
    }
  }

  if (!kind) return <GuideScreen title="Local data" kicker="SETTINGS">
    <PreviewButton quiet label="Back to Settings" onPress={close} />
  </GuideScreen>;

  return <GuideScreen title={title} kicker="SETTINGS" subtitle="Opening this page does not change your data.">
    <Panel tone={erase ? 'paper' : 'ice'}>
      <Text style={ui.text}>{erase ? formatRemoveAllAppDataDetailsMessage(store) : formatClearLocalDiagnosticsMessage()}</Text>
    </Panel>
    {store && erase && manage && <PreviewButton quiet label="Manage store subscription" onPress={() =>
      void Linking.openURL(manage).catch(() => setError('Open your app store to manage your subscription.'))} />}
    {confirmation === kind ? <Panel tone="violet">
      <Text accessibilityRole="header" style={ui.section}>{erase ? 'Erase everything on this device?' : 'Clear local diagnostics?'}</Text>
      <Text style={ui.text}>{erase ? 'This cannot be undone.' : 'Your recovery entries will stay on this device.'}</Text>
      <PreviewButton label={busy ? 'Working…' : erase ? 'Permanently remove app data' : 'Confirm reset diagnostics'}
        onPress={() => void confirm()} disabled={busy} />
      <PreviewButton quiet label="Cancel" disabled={busy} onPress={() => setConfirmation(null)} />
    </Panel> : finished ? <Text accessibilityLiveRegion="polite" style={ui.text}>Diagnostics cleared. Your recovery entries were not deleted.</Text> :
      <PreviewButton label={erase ? 'Continue to confirmation' : 'Clear diagnostics'} onPress={() => { setError(''); setConfirmation(kind); }} />}
    {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
    {!busy && confirmation !== kind && <PreviewButton quiet label="Back to Settings" onPress={close} />}
  </GuideScreen>;
}
