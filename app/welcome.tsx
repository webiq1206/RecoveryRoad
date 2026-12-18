import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LegalDocLinksRow } from '../components/LegalDocLinksRow';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { RecoveryWelcomeHero } from '../components/RecoveryWelcomeHero';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { useUser } from '../core/domains/useUser';
import { useAppStore } from '../stores/useAppStore';
import { addDaysToDateKey, getLocalDateKey } from '../utils/checkInDate';
import { parseSoberDate } from '../utils/previewRecovery';

const demoEnabled = Platform.OS === 'web' && process.env.EXPO_PUBLIC_RR_DEMO_HISTORY === '1';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, isLoading, updateProfile } = useUser();
  const onboardedInCentralStore = useAppStore(state => state.userProfile?.hasCompletedOnboarding);
  const updateCentral = useAppStore.use.updateUserState();
  if (isLoading) return <View style={[ui.screen, styles.welcomeSurface, styles.loading]}><ActivityIndicator /></View>;
  if (profile.hasCompletedOnboarding || onboardedInCentralStore) return <Redirect href="/(tabs)/(home)/today-hub" />;

  return <ScreenScrollView style={[ui.screen, styles.welcomeSurface]} contentContainerStyle={[
    ui.content, styles.content, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 14 },
  ]}>
    <RecoveryWelcomeHero label="RecoveryRoad" title="Congratulations!!" immersive>
      <Text style={[ui.text, styles.message]}>Showing up for yourself is a step worth celebrating. You don’t have to figure it all out today. Just take the next step.</Text>
      <PreviewButton quiet label="Let’s Get Started" onPress={() => router.replace('/onboarding')} />
      {demoEnabled && <PreviewButton quiet label="Explore with sample data" onPress={() => {
        if (typeof window !== 'undefined') window.sessionStorage.setItem('rr:four-pillars:sample','1');
        const demo = {
          name: 'Preview', addictions: ['Alcohol'], hasCompletedOnboarding: true,
          soberDate: parseSoberDate(addDaysToDateKey(getLocalDateKey(), -65))!,
          privacyControls: { ...profile.privacyControls, isAnonymous: true, shareProgress: false, shareMood: false, allowCommunityMessages: false },
        };
        updateProfile(demo);
        updateCentral(demo);
        router.replace('/(tabs)/(home)/today-hub');
      }} />}
    </RecoveryWelcomeHero>
    <LegalDocLinksRow compact />
    <Text style={[ui.small, styles.footer]}>A self-help tool, not medical or emergency care.</Text>
  </ScreenScrollView>;
}

const styles = StyleSheet.create({
  welcomeSurface: { backgroundColor: '#E8EDF9' },
  content: { flexGrow: 1, paddingHorizontal: 14, gap: 8 },
  loading: { alignItems: 'center', justifyContent: 'center' },
  message: { fontSize: 17, lineHeight: 25, color: '#ECF1FF', maxWidth: 340, alignSelf: 'center', textAlign: 'center' },
  footer: { textAlign: 'center' },
});
