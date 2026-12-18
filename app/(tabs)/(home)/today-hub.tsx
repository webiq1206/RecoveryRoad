import React from 'react';
import { Redirect } from 'expo-router';
import { useUser } from '../../../core/domains/useUser';
import { useAppStore } from '../../../stores/useAppStore';
import { HomeLoadingSkeleton } from '../../../components/LoadingSkeleton';
import { RecoveryTodayPreview } from '../../../components/RecoveryTodayPreview';

export default function TodayHubScreen() {
  const { isLoading, profile } = useUser();
  const central = useAppStore((state) => state.userProfile);
  if (isLoading) return <HomeLoadingSkeleton />;
  if (!profile.hasCompletedOnboarding && !central?.hasCompletedOnboarding) return <Redirect href="/welcome" />;
  return <RecoveryTodayPreview />;
}

