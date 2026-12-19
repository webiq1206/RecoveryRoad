import {PremiumReminders} from "../components/PremiumReminders";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useGlobalSearchParams, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useCallback } from "react";
import { ActivityIndicator, Button, Platform, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppSystemBars } from "../components/AppSystemBars";
import { ConnectionProvider } from "../providers/ConnectionProvider";
import { RecoveryRoomsProvider } from "../providers/RecoveryRoomsProvider";
import { SubscriptionProvider } from "../providers/SubscriptionProvider";
import { EngagementProvider } from "../providers/EngagementProvider";
import { RiskPredictionProvider } from "../providers/RiskPredictionProvider";
import { CommunityProvider } from "../providers/CommunityProvider";
import { TherapistProvider } from "../providers/TherapistProvider";
import { SecurityProvider, useSecurity } from "../providers/SecurityProvider";
import { StageDetectionProvider } from "../providers/StageDetectionProvider";
import { ProviderModeProvider } from "../providers/ProviderModeProvider";
import { RetentionProvider } from "../providers/RetentionProvider";
import { NotificationProvider } from "../providers/NotificationProvider";
import { EnterpriseProvider } from "../providers/EnterpriseProvider";
import ErrorBoundary from "../components/ErrorBoundary";
import { BehavioralNotificationSync } from "../components/BehavioralNotificationSync";
import { CheckInReminderSync } from "../components/CheckInReminderSync";
import LockScreen from "../components/LockScreen";
import Colors from "../constants/colors";
import { BRAND } from "../constants/branding";
import {
  defaultStackScreenOptions,
  fadeAnimation,
  fadeAnimationDuration,
  modalAnimation,
  modalAnimationDuration,
} from "../constants/theme";
import { useShakeToCrisis } from "../hooks/useShakeToCrisis";
import { usePhonePortraitLock } from "../hooks/usePhonePortraitLock";
import { shouldEnableStrictIARedirects } from "../utils/legacyRoutes";
import { logger } from "../utils/logger";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

function RootLayoutNav() {
  useShakeToCrisis();
  const path = usePathname().replace(/\/+$/, '');
  const {id: guideId} = useGlobalSearchParams<{id?: string}>();
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const preserve = ['', '/welcome', '/onboarding', '/today-hub'].includes(path);
    const whiteChoices = ['/preview-build','/rebuild'].includes(path) || (path === '/recovery-guide' && guideId === 'future-estimate');
    const whiteGuide = ['/tools','/journal','/new-journal','/preview-guided-exercises'].includes(path) || (path === '/recovery-guide' && ['library','goal-plans','urge','workbook'].includes(guideId ?? ''));
    document.documentElement.dataset.fieldRoute = path;
    document.documentElement.dataset.fieldGuideScreen = path === '/recovery-guide' ? (guideId ?? '') : '';
    document.documentElement.dataset.fieldShade = preserve || whiteGuide ? 'original' : whiteChoices ? 'white-choices' : 'deeper';
  }, [path, guideId]);
  return (
    <>
      <CheckInReminderSync />
      <PremiumReminders />
      <BehavioralNotificationSync />
      <Stack
        screenOptions={{
          headerBackTitle: "Back",
          ...defaultStackScreenOptions,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="my-why" options={{ title: "My Why - Motivation" }} />
        <Stack.Screen name="recovery-guide" options={{ title: "Field Guide" }} />
        <Stack.Screen name="settings-action" options={{ title: "Settings" }} />
        <Stack.Screen name="settings-data" options={{ title: "Local data" }} />
        <Stack.Screen name="field-design" options={{ title: "Preview designs" }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        <Stack.Screen name="new-journal" options={{ title: 'Journal', presentation: 'modal', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="journal-detail" options={{ title: 'Journal Entry' }} />
        <Stack.Screen name="motivation-package" options={{ title: 'Motivation' }} />
        <Stack.Screen name="workbook-section" options={{ title: 'Exercises' }} />
        <Stack.Screen name="crisis-mode" options={{ headerShown: false, presentation: 'fullScreenModal', animation: fadeAnimation, animationDuration: fadeAnimationDuration }} />
        <Stack.Screen name="preview-more" options={{ headerShown: false }} />
        <Stack.Screen name="preview-help-directory" options={{ title: 'Help directory' }} />
        <Stack.Screen name="preview-journal-library" options={{ headerShown: false }} />
        <Stack.Screen name="preview-journal-entries" options={{ title: 'Journal Entries' }} />
        <Stack.Screen name="preview-guided-exercises" options={{ title: 'Extended Workbook', headerTitle: () => null }} />
        <Stack.Screen name="quick-check-in" options={{ title: "Daily Check-in", presentation: "modal" }} />
        <Stack.Screen name="check-in-now" options={{ title: 'Check-in Now' }} />
        <Stack.Screen name="daily-checkin" options={{ headerShown: false, presentation: 'modal', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="preview-build" options={{ title: 'The New You', presentation: 'modal', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="rebuild" options={{ presentation: 'modal', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="checkin" options={{ title: 'Daily Check-In', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="emergency" options={{ headerShown: false, presentation: 'fullScreenModal', animation: fadeAnimation, animationDuration: fadeAnimationDuration }} />
        <Stack.Screen name="recovery-rooms" options={{ title: 'Connect' }} />
        <Stack.Screen name="room-session" options={{ headerShown: false, presentation: 'modal', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen
          name="subscription-plans"
          options={{
            title: 'Plans & benefits',
            presentation: 'modal',
            animation: modalAnimation,
            animationDuration: modalAnimationDuration,
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.text,
          }}
        />
        <Stack.Screen name="how-to-use" options={{ title: `How to Use ${BRAND.appName}`, animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="why-stability-important" options={{ title: 'Why is Stability Important?', animation: modalAnimation, animationDuration: modalAnimationDuration }} />
        <Stack.Screen name="stumble-accountability" options={{ title: 'Accountability', headerShown: true }} />
        <Stack.Screen name="relapse-plan" options={{ title: 'Relapse Plan' }} />
        <Stack.Screen name="log-an-urge" options={{ title: 'Log an Urge' }} />
        <Stack.Screen name="relapse-recovery" options={{ title: 'Log a Slip', headerTitle: () => null }} />
        <Stack.Screen name="relapse-detection" options={{ title: 'Wellness signals' }} />
        <Stack.Screen name="provider-portal" options={{ title: 'Care partner workspace' }} />
        <Stack.Screen name="client-detail" options={{ title: 'Client Detail' }} />
        <Stack.Screen name="security-settings" options={{ title: 'Security & Privacy' }} />
        <Stack.Screen name="retention-insights" options={{ title: 'Your Recovery Journey' }} />
        <Stack.Screen name="advanced-analytics" options={{ title: 'Advanced Analytics' }} />
        <Stack.Screen name="insights" options={{ title: 'Growth Insights' }} />
        <Stack.Screen name="enterprise-layout" options={{ headerShown: false }} />
        <Stack.Screen name="insights-explained" options={{ title: 'Growth Insights Explained' }} />
        <Stack.Screen name="recovery-stages-explained" options={{ title: 'Recovery Stages Explained' }} />
        <Stack.Screen name="early-warning-explained" options={{ title: 'Wellness signals explained' }} />
        <Stack.Screen name="recovery-insights-explained" options={{ title: 'Your Recovery Journey Explained' }} />
        <Stack.Screen name="protection-profile" options={{ title: 'Wellness snapshot' }} />
        <Stack.Screen name="first-day" options={{ title: 'Your First Day', headerShown: false }} />
        <Stack.Screen name="daily-guidance" options={{ title: 'Your Day' }} />
        <Stack.Screen name="wizard" options={{ title: 'Guided Wizard' }} />
        <Stack.Screen name="check-in-history" options={{ title: "Check-in history" }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="tools" options={{ title: 'Urge Suppressor', headerTitle: () => null }} />
        <Stack.Screen name="community-guidelines" options={{ title: 'Connect safety' }} />
        <Stack.Screen name="privacy-policy" options={{ title: 'Privacy Policy' }} />
        <Stack.Screen name="terms-of-service" options={{ title: 'Terms of Service' }} />
        <Stack.Screen name="data-and-sharing" options={{ title: 'Your data & sharing' }} />
      </Stack>
    </>
  );
}

function SecuredApp() {
  const { isLocked, isAuthenticated, settings, isSecuritySettingsReady, storageError, retryStorage } = useSecurity();

  const handleUnlock = useCallback(() => {
    console.log('[Security] App unlocked');
  }, []);

  if (storageError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 32, backgroundColor: Colors.background }}>
        <Text style={{ color: Colors.text, fontSize: 18, marginBottom: 20 }}>
          Secure storage is unavailable. Unlock your device, check free space and try again. Don’t uninstall the app or clear its data.
        </Text>
        <Button title="Try again" onPress={retryStorage} />
      </View>
    );
  }
  if (!isSecuritySettingsReady) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (settings.isAuthEnabled && isLocked && !isAuthenticated) {
    return <LockScreen onUnlock={handleUnlock} mode="unlock" />;
  }

  return (
    <SubscriptionProvider>
      <ProviderModeProvider>
        <StageDetectionProvider>
          <EngagementProvider>
            <RiskPredictionProvider>
              <ConnectionProvider>
                <RecoveryRoomsProvider>
                  <CommunityProvider>
                    <TherapistProvider>
                      <RetentionProvider>
                        <NotificationProvider>
                          <EnterpriseProvider>
                            <RootLayoutNav />
                          </EnterpriseProvider>
                        </NotificationProvider>
                      </RetentionProvider>
                    </TherapistProvider>
                  </CommunityProvider>
                </RecoveryRoomsProvider>
              </ConnectionProvider>
            </RiskPredictionProvider>
          </EngagementProvider>
        </StageDetectionProvider>
      </ProviderModeProvider>
    </SubscriptionProvider>
  );
}

export default function RootLayout() {
  usePhonePortraitLock();

  useEffect(() => {
    SplashScreen.hideAsync();

    if (__DEV__) {
      logger.info("IA strict redirects mode", {
        enabled: shouldEnableStrictIARedirects(),
      });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppSystemBars style="dark" />
        <ErrorBoundary fallbackMessage="Something unexpected happened. Your recovery data is safe.">
          <SecurityProvider>
            <SecuredApp />
          </SecurityProvider>
        </ErrorBoundary>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
