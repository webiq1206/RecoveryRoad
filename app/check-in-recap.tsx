import {weekEntries} from '../utils/recoveryAccess';
import {getLocalDateKey} from '../utils/checkInDate';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { GuideScreen, Panel } from '../components/FieldGuideUI';
import { previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useQuickCheckInStore } from '../stores/useQuickCheckInStore';
import { reflectionSummary } from '../utils/previewRecovery';

export default function CheckInRecap() {
  const { load, entries, ready } = useQuickCheckInStore();
  const [error, setError] = useState(false);
  useEffect(() => { void load().catch(() => setError(true)); }, [load]);
  const summary = reflectionSummary(weekEntries(entries,getLocalDateKey()));
  return <GuideScreen title="Daily Check-in recap" kicker="YOUR PROGRESS" subtitle="A look at the last seven days. Skipped answers don’t count.">
    <Panel tone="ice" testID="fg-check-in-recap">
      {error ? <Text accessibilityRole="alert" style={ui.error}>Could not load check-ins.</Text> :
       !ready ? <Text style={ui.text}>Loading your check-ins…</Text> : summary.count < 3 ?
       <Text style={ui.text}>After three Daily Check-ins, you’ll see your recap here.</Text> :
       summary.fields.map(field => <View key={field.key} style={{gap:4,paddingVertical:6}}>
        <Text accessibilityRole="header" style={ui.section}>{field.label}</Text>
        <Text style={ui.text}>{field.answered < 3 ? 'Not enough answers yet.' :
          field.values.map(value => `${value.value}: ${value.count} of ${field.answered}`).join(' · ')}</Text>
       </View>)}
    </Panel>
  </GuideScreen>;
}
