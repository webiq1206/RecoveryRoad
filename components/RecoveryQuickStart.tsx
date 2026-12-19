import { useSubscription } from '../providers/SubscriptionProvider';
import {trackerSelection} from '../utils/recoveryAccess';
import React, { useState } from 'react';
import { RecoveryWelcomeHero } from './RecoveryWelcomeHero';
import { parseRecoveryDate } from '../utils/recoveryDateFormat';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ADDICTION_TYPES } from '../constants/milestones';
import { useUser } from '../core/domains/useUser';
import { useAppStore } from '../stores/useAppStore';
import { parseSoberDate } from '../utils/previewRecovery';
import { ScreenScrollView } from './ScreenScrollView';
import { LegalDocLinksRow } from './LegalDocLinksRow';
import { PreviewButton, PreviewDateInput, previewStyles as ui } from './PreviewRecoveryUI';
import { getLocalDateKey } from '../utils/checkInDate';

const quickHabits = ['Alcohol', 'Smoking', 'Vaping', 'Other'];
export function RecoveryQuickStart() {
  const {isPremium}=useSubscription();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, isLoading } = useUser();
  const updateCentral = useAppStore.use.updateUserState();
  const [habits, setHabits] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [dateMode, setDateMode] = useState(false);
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [other, setOther] = useState('');
  const [soberDate, setSoberDate] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [username, setUsername] = useState('');
  const otherSelected = habits.includes('Other');
  const otherName = other.trim();
  const canContinue = habits.length > 0 && (!otherSelected || (!!otherName && otherName.toLowerCase() !== 'other'));
  const continueToAccount = (value: string) => { setSoberDate(value); setStep(3); };
  const finish = () => {
    if (isLoading || (!anonymous && !username.trim())) return;
    if (!profile.hasCompletedOnboarding) {
      const updates = {
        name: anonymous ? 'Anonymous' : username.trim(),
        addictions: habits.map(habit => habit === 'Other' ? otherName : habit)
          .filter((habit, i, list) => !!habit && list.findIndex(value => value.toLowerCase() === habit.toLowerCase()) === i),
        soberDate,
        hasCompletedOnboarding: true,
        privacyControls: { ...profile.privacyControls, isAnonymous: anonymous, shareProgress: false, shareMood: false, allowCommunityMessages: false },
      };
      updateProfile(updates);
      updateCentral(updates);
    }
    router.replace('/(tabs)/(home)/today-hub' as any);
  };
  const saveDate = () => {
    const value = parseRecoveryDate(date, profile.dateFormat);
    if (!value) { setError('Enter a real date that is today or earlier.'); return; }
    continueToAccount(value);
  };

  return (
    <ScreenScrollView style={ui.screen} keyboardShouldPersistTaps="handled"
      contentContainerStyle={[ui.content, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28 }]}>
      <RecoveryWelcomeHero label={`RECOVERYROAD  •  ${step} OF 3`} title={step === 1 ? 'One day at a time.' : step === 2 ? 'When did you start?' : 'Create Account'} />
      {step === 1 ? <>
        <Text style={ui.text}>A private place to count your days, check in, and write down what helps. No name needed.</Text>
        <View style={ui.card}>
          <Text style={ui.section}>What would you like to track?</Text>
          <Text style={ui.small}>{isPremium?'Choose one or more.':'Choose one to start. Premium adds more trackers.'} You can change this later.</Text>
          <View style={ui.row}>{(expanded ? ADDICTION_TYPES : quickHabits).map((habit) =>
            <PreviewButton key={habit} label={habit} quiet selected={habits.includes(habit)}
              onPress={() => setHabits(trackerSelection(habits,habit,isPremium))} />
          )}</View>
          {otherSelected && <View style={{gap:5}}>
            <Text style={ui.small}>What else would you like to track?</Text>
            <TextInput testID="onboarding-other" accessibilityLabel="Other addiction" value={other} onChangeText={setOther}
              placeholder="Enter your addiction or habit" style={ui.field} maxLength={60} />
          </View>}
          {!expanded && <PreviewButton label="See all options" quiet onPress={() => setExpanded(true)} />}
        </View>
        <PreviewButton label="Continue" onPress={() => setStep(2)} disabled={!canContinue || isLoading} />
        <PreviewButton label="Skip for now" quiet onPress={() => { setHabits([]); setOther(''); setStep(2); }} disabled={isLoading} />
        <LegalDocLinksRow compact />
        <Text style={ui.small}>A self-help tool, not medical or emergency care.</Text>
      </> : step === 2 ? <>
        <Text style={ui.text}>Already working on your goal? Bring your real start date with you.</Text>
        <PreviewButton label="Start today" onPress={() => continueToAccount(parseSoberDate(getLocalDateKey())!)} disabled={isLoading} />
        <PreviewButton label="Enter a start date" quiet onPress={() => setDateMode(true)} />
        {dateMode && <View style={ui.card}><PreviewDateInput format={profile.dateFormat} value={date} onChange={(v) => { setDate(v); setError(''); }} />
          {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
          <PreviewButton label="Save date and continue" onPress={saveDate} disabled={isLoading} />
        </View>}
        <PreviewButton label="Skip date for now" quiet onPress={() => continueToAccount('')} disabled={isLoading} />
        <PreviewButton label="Back" quiet onPress={() => setStep(1)} />
      </> : <>
        <Text style={ui.text}>Stay anonymous or choose a username. Your choice is saved in this browser, not sent to a server.</Text>
        <View style={ui.card}>
          <PreviewButton label="Stay anonymous" quiet selected={anonymous} onPress={() => setAnonymous(true)} />
          <PreviewButton label="Use a username" quiet selected={!anonymous} onPress={() => setAnonymous(false)} />
          {!anonymous && <View style={{gap:5}}>
            <Text style={ui.small}>Username</Text>
            <TextInput testID="onboarding-username" accessibilityLabel="Username" placeholder="Choose a username" style={ui.field}
              value={username} onChangeText={setUsername} maxLength={40} autoCapitalize="none" autoCorrect={false} />
          </View>}
        </View>
        <PreviewButton label="Create Account" testID="onboarding-finish" onPress={finish} disabled={isLoading || (!anonymous && !username.trim())} />
        <PreviewButton label="Back" quiet onPress={() => setStep(2)} />
      </>}
    </ScreenScrollView>
  );
}
