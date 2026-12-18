import React, { useEffect, useRef, useState } from 'react';
import { Waves, Smile, Activity, Moon, MapPin } from 'lucide-react-native';
import { reviewPalette as ink } from '../constants/reviewPalette';
import { Platform, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useQuickCheckInStore } from '../stores/useQuickCheckInStore';
import { getLocalDateKey } from '../utils/checkInDate';
import { reflectionFields, type QuickEntry } from '../utils/previewRecovery';

const prompts = {urge: Waves, mood: Smile, stress: Activity, sleep: Moon, environment: MapPin};
const questionTones = [
  { card: '#EDF7FA', answer: '#DBEDF4', picked: '#B8D9EB', line: '#90B5C8', ink: '#244962' },
  { card: '#F5F1FD', answer: '#E9E1F8', picked: '#D7C6F2', line: '#A493C4', ink: '#4B3770' },
  { card: '#EEF8F3', answer: '#DDEFE6', picked: '#C0E2D0', line: '#8EB9A8', ink: '#235748' },
  { card: '#F0F3FC', answer: '#E1E8F9', picked: '#CAD8F5', line: '#98A9CD', ink: '#324B7B' },
  { card: '#F3F5FB', answer: '#E4E8F3', picked: '#CBD5EA', line: '#96A6BE', ink: '#344E68' },
] as const;
export default function QuickCheckIn() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const insets = useSafeAreaInsets();
  const { entries, ready, load, save } = useQuickCheckInStore();
  const [day] = useState(getLocalDateKey);
  const today = entries.find((x) => x.day === day);
  const [answers, setAnswers] = useState<QuickEntry>({ day });
  const [saved, setSaved]=useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const initialized = useRef(false);
  useEffect(() => { load().catch(() => setError('Could not load your check-in. Please close and reopen this screen.')); }, [load]);
  useEffect(() => {
    if (!ready || initialized.current) return;
    initialized.current = true;
    if (today) {
      setAnswers(today);
    }
  }, [ready, today]);
  async function submit() {
    if (saving || !ready || !reflectionFields.some(({ key }) => !!answers[key])) return;
    setSaving(true);
    try { await save(answers); setSaved(true); setSaving(false); }
    catch { setError('Could not save this check-in. Try again.'); setSaving(false); }
  }
  if(saved)return <ScreenScrollView testID="fg-checkin-saved" style={ui.screen} contentContainerStyle={ui.content}>
    <Text style={ui.hero} accessibilityRole="header">Check-in saved</Text>
    <Text style={ui.text}>Your answers were saved on this device.</Text>
    {answers.urge==='Strong'&&<PreviewButton quiet label="Get through an urge" onPress={()=>router.push({pathname:'/recovery-guide',params:{id:'urge'}})}/>}
    <PreviewButton label="Done" onPress={()=>router.dismissTo(from === 'today' ? '/(tabs)/today' : '/(tabs)/(home)/today-hub')}/>
  </ScreenScrollView>;
  return <ScreenScrollView style={ui.screen} contentContainerStyle={[ui.content, { paddingBottom: insets.bottom + 30 }]}>
    <Text style={ui.caption}>TAKE A BREATH</Text>
    <Text style={ui.hero} accessibilityRole="header">Daily Check-in</Text>
    <Text style={ui.text}>Answer what feels useful. Skip the rest.</Text>
    {reflectionFields.map(({ key, label, choices }, index) => {
      const Icon = prompts[key];
      const tone = questionTones[index % questionTones.length];
      return <View key={key} testID={'fg-checkin-topic-' + key} style={[ui.card, {backgroundColor:tone.card,borderColor:tone.line}]}>
        <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
          <View style={{backgroundColor:ink.paper,borderRadius:12,padding:8}}><Icon size={21} color={tone.ink} /></View>
          <Text style={[ui.section,{color:ink.ink}]}>{label}</Text>
        </View>
        <View style={ui.row}>
          {choices.map((choice) => {
            const selected = answers[key] === choice;
            return <Pressable key={choice} accessibilityRole="button" accessibilityLabel={choice}
              accessibilityState={{selected,disabled:!ready}} {...(Platform.OS === 'web' ? {'aria-pressed':selected} : {})}
              disabled={!ready} onPress={() => setAnswers(a => ({ ...a, [key]: a[key] === choice ? undefined : choice }))}
              style={({pressed})=>[ui.button,{backgroundColor:selected?tone.picked:tone.answer,borderColor:selected?tone.ink:tone.line,opacity:!ready ? .55 : pressed ? .78 : 1}]}>
              <Text style={[ui.buttonText,{color:tone.ink}]}>{choice}{selected?' ✓':''}</Text>
            </Pressable>;
          })}
        </View>
      </View>
    })}
    {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
    <PreviewButton label={saving ? 'Saving…' : 'Save check-in'} onPress={submit} disabled={!ready || !reflectionFields.some(({ key }) => !!answers[key]) || saving} />
    <Text style={ui.small}>No score and no right answer. Your entries are stored by this app on this device.</Text>
  </ScreenScrollView>;
}
