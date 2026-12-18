import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useUser } from '../core/domains/useUser';
import { useAppStore } from '../stores/useAppStore';
import Colors from '../constants/colors';

export function AppEntryRedirect() {
  const { isLoading, profile } = useUser();
  const centralProfile = useAppStore((s) => s.userProfile);
  if (isLoading) return <View style={styles.boot}><ActivityIndicator color={Colors.primary} /></View>;
  if (!profile.hasCompletedOnboarding && !centralProfile?.hasCompletedOnboarding) return <Redirect href="/welcome" />;
  return <Redirect href="/(tabs)/(home)/today-hub" />;
}
const styles = StyleSheet.create({ boot: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background } });
