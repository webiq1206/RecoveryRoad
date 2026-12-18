import { slipTones } from '../constants/fieldGuideToolTones';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Footprints, Waves } from 'lucide-react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PreviewButton, previewStyles as ui } from './PreviewRecoveryUI';
import { reviewPalette as palette } from '../constants/reviewPalette';
import { URGE_LEVELS, type UrgeLevel, useUrgeLogStore } from '../stores/useUrgeLogStore';
import { formatRecoveryDate, type RecoveryDateFormat } from '../utils/recoveryDateFormat';

function OptionalLogCard({ variant, title, description, children }: {
  variant: 'urge' | 'stumble';
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const urge = variant === 'urge';
  const Icon = urge ? Waves : Footprints;
  const darkAccent = urge ? '#174B70' : '#4A427A';
  return (
    <LinearGradient testID={'fg-optional-'+variant} colors={urge ? ['#DEF3F5', '#DBEAFB', '#D2E4F8'] : slipTones.gradient}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.card, { borderColor: urge ? palette.mintLine : palette.lilacLine }]}>
      <View style={s.top}>
        <View style={s.icon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Icon size={21} color={darkAccent} />
        </View>
        <Text style={[s.badge, { color: darkAccent }]}>Only if needed</Text>
      </View>
      <Text accessibilityRole="header" style={s.title}>{title}</Text>
      <Text style={[ui.text,{color:palette.secondary}]}>{description}</Text>
      {children}
    </LinearGradient>
  );
}

export function TodayOptionalLogs({ onStumble, dateFormat }: {
  onStumble: () => void;
  dateFormat?: RecoveryDateFormat;
}) {
  return <>
    <UrgeLogCard dateFormat={dateFormat} />
    <OptionalLogCard variant="stumble" title="Log a Slip" description="One hard moment doesn’t undo the work you’ve done. If you want to log it, you can do that here without judgment.">
      <PreviewButton quiet label="Log a Slip" onPress={onStumble} testID="stumble-log-open" />
    </OptionalLogCard>
  </>;
}

export function UrgeLogCard({ dateFormat, standalone = false, onClose }: {
  dateFormat?: RecoveryDateFormat;
  standalone?: boolean;
  onClose?: () => void;
}) {
  const router=useRouter();
  const { entries, load, add } = useUrgeLogStore();
  const [open, setOpen] = useState(standalone);
  const [showHistory, setShowHistory] = useState(false);
  const [intensity, setIntensity] = useState<UrgeLevel>();
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  useEffect(() => {
    if (standalone) void load().catch(() => setError('Could not open your saved urge log. Please try again.'));
  }, [standalone, load]);

  const openLog = () => {
    setSaved(false);
    setError('');
    setShowHistory(false);
    setOpen(true);
    void load().catch(() => setError('Could not open your saved urge log. Please try again.'));
  };

  const cancel = () => {
    setIntensity(undefined);
    setNote('');
    setError('');
    setShowHistory(false);
    setOpen(false);
  };

  async function submit() {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setError('');
    try {
      await add(intensity, note);
      cancel();
      setSaved(true);
    } catch {
      setError('Could not save this urge. Your note is still here if you want to try again.');
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return <OptionalLogCard variant="urge" title="Log an Urge" description="An urge doesn’t erase your progress. If it helps, take a moment to note what you felt.">
      {open ? <>
        <Text style={s.label}>How strong was it? (Optional)</Text>
        <View style={ui.row}>
          {URGE_LEVELS.map((level) => <PreviewButton key={level} quiet label={level} disabled={saving}
            selected={intensity === level} onPress={() => setIntensity(intensity === level ? undefined : level)} />)}
        </View>
        <Text style={s.label}>What was happening? (Optional)</Text>
        <TextInput editable={!saving} accessibilityLabel="Optional urge note" value={note} onChangeText={setNote} multiline
          placeholder="Anything you want to remember" placeholderTextColor={palette.secondary}
          maxLength={240} style={[ui.field, s.note]} testID="urge-log-note" />
        {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
        <PreviewButton label={saving ? 'Saving…' : 'Save urge'} onPress={submit} disabled={saving} surface={standalone?undefined:{backgroundColor:"#BEDBE9",borderColor:"#7EA8BB",textColor:"#16374F"}} testID="urge-log-save" />
        <PreviewButton label="Cancel" quiet onPress={onClose ?? cancel} disabled={saving} />
        {entries.length > 0 && <PreviewButton label={showHistory ? 'Hide recent urges' : 'Show recent urges'}
          quiet onPress={() => setShowHistory(!showHistory)} disabled={saving} testID="urge-log-history" />}
        {showHistory && entries.slice(0, 10).map((entry, i) => <View key={entry.timestamp + ':' + i} style={s.historyEntry}>
          <Text style={s.label}>{formatRecoveryDate(new Date(entry.timestamp), dateFormat)}{entry.intensity ? ' · ' + entry.intensity : ''}</Text>
          {!!entry.note && <Text style={ui.small}>{entry.note}</Text>}
        </View>)}
        <Text style={ui.small}>Saved on this device. Logging an urge won’t change your sobriety date.</Text>
      </> : <>
        {saved && <><Text accessibilityLiveRegion="polite" style={s.label}>Urge saved.</Text><PreviewButton label="Try a coping tool" quiet onPress={()=>router.push({pathname:'/recovery-guide',params:{id:'urge'}})}/></>}
        <PreviewButton quiet label="Log an Urge" onPress={openLog} testID="urge-log-open" />
      </>}
    </OptionalLogCard>;
}

const s = StyleSheet.create({
  card: { borderRadius: 26, borderWidth: 1, overflow: 'hidden', padding: 18, gap: 10 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  icon: { backgroundColor: '#FFFFFFCC', borderRadius: 14, padding: 9 },
  badge: { backgroundColor: '#FFFFFFDC', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, fontSize: 12, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  title: { color: palette.ink, fontSize: 24, lineHeight: 29, fontWeight: '800' },
  label: { color: palette.ink, fontSize: 14, fontWeight: '700', lineHeight: 21 },
  note: { backgroundColor: palette.paper, minHeight: 74, textAlignVertical: 'top' },
  historyEntry: { backgroundColor: palette.paper, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, gap: 3 },
});
