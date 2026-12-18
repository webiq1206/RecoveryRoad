import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { UrgeLogCard } from '../components/TodayOptionalLogs';
import { previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useUser } from '../core/domains/useUser';

export default function LogAnUrgeScreen() {
  const router = useRouter();
  const { profile } = useUser();
  return <ScreenScrollView style={ui.screen} contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
    <Stack.Screen options={{ title: 'Log an Urge', headerTitle: () => null }} />
    <UrgeLogCard standalone dateFormat={profile.dateFormat}
      onClose={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/(home)/today-hub')} />
  </ScreenScrollView>;
}
