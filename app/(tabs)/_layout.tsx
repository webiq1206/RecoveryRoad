import { Platform } from 'react-native';
import React from 'react';
import { reviewPalette as pastel } from '../../constants/reviewPalette';
import { ActivityIndicator, View, type ColorValue } from 'react-native';
import { useUser } from '../../core/domains/useUser';
import { useAppStore } from '../../stores/useAppStore';
import { Redirect, Tabs } from 'expo-router';
import { Sun, Timer, ChartNoAxesColumnIncreasing, LayoutGrid, HeartHandshake } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const icons = { Tracker: Timer, Today: Sun, Progress: ChartNoAxesColumnIncreasing, Tools: LayoutGrid, Support: HeartHandshake };
function show(title: keyof typeof icons) {
  const Icon = icons[title];
  return { title, tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => <Icon color={typeof color === 'string' ? color : pastel.green} size={size} strokeWidth={2} /> };
}
const hidden = { href: null } as const;
export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { profile, isLoading } = useUser();
  const onboardedInCentralStore = useAppStore(state => state.userProfile?.hasCompletedOnboarding);
  if (isLoading) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: pastel.canvas }}><ActivityIndicator /></View>;
  if (!profile.hasCompletedOnboarding && !onboardedInCentralStore) return <Redirect href="/welcome" />;
  return <Tabs screenOptions={{
    headerShown: false, tabBarActiveTintColor: Platform.OS === 'web' ? 'var(--fg-accent)' : pastel.green, tabBarInactiveTintColor: Platform.OS === 'web' ? 'var(--fg-muted)' : pastel.secondary,
    tabBarStyle: { backgroundColor: Platform.OS === 'web' ? 'var(--fg-paper)' : pastel.paper, borderTopColor: Platform.OS === 'web' ? 'var(--fg-line)' : pastel.frame, height: 72 + insets.bottom, paddingBottom: insets.bottom + 7, paddingTop: 5 },
    tabBarLabelStyle: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  }}>
    <Tabs.Screen name="(home)" options={show('Tracker')} />
    <Tabs.Screen name="today" options={show('Today')} />
    <Tabs.Screen name="progress" options={show('Progress')} />
    <Tabs.Screen name="journal" options={show('Tools')} />
    <Tabs.Screen name="support" options={show('Support')} />
    {['rebuild','connection','accountability','profile','community','check-ins/index','relapse-prevention/index','milestones','pledges','triggers'].map(name =>
      <Tabs.Screen key={name} name={name} options={hidden} />
    )}
  </Tabs>;
}
