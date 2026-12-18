import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Switch,
  Platform,
} from 'react-native';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { Stack, useRouter } from 'expo-router';
import {
  BarChart3,
  MessageCircle,
  Bell,
  BellOff,
  Lock,
  ChevronLeft,
  ChevronRight,
  Building2,
  Scale,
  PauseCircle,
  PlayCircle,
  Gauge,
  Crown,
  FileText,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '../constants/colors';
import { reviewPalette } from '../constants/reviewPalette';
import { isCommunityFeatureEnabled } from '../core/communityFeaturesArchived';
import { useUser } from '../core/domains/useUser';
import { useEngagement } from '../providers/EngagementProvider';
import { useSubscription } from '../providers/SubscriptionProvider';
import { useOpenPremiumPaywall } from '../hooks/useOpenPremiumPaywall';
import { useNotifications } from '../providers/NotificationProvider';
import { useProviderMode } from '../providers/ProviderModeProvider';
import type { PrivacyControls, NotificationIntensityLevel } from '../types';
import {
  NOTIFICATION_INTENSITY_CONFIG,
  type NotificationIntensity,
} from '../constants/notifications';
import { SHOW_SETTINGS_ACCOUNT_SECTION } from '../core/settingsUiFlags';
import { RECOVERY_DATE_FORMATS, normalizeRecoveryDateFormat, formatRecoveryDate } from '../utils/recoveryDateFormat';
import { DEFAULT_DAILY_CHECK_IN_TIME, displayDailyCheckInTime, normalizeDailyCheckInTime } from '../utils/dailyCheckInReminder';
import { GuideRow } from '../components/FieldGuideUI';
import { DailyPledgeSettings } from '../components/settings/DailyPledgeSettings';
import { neutralSettingSurface, SettingsChoice, SettingsDisclosure } from '../components/settings/NeutralSettingsControls';
import { FieldGuideAccountSettings } from '../components/settings/FieldGuideAccountSettings';
import { SettingsAccountSection } from '../components/settings/SettingsAccountSection';

const settingsCanvas = Platform.OS === 'web' ? 'var(--fg-settings-canvas, #e5f2fd)' : reviewPalette.ice;
const accountDanger = '#78192A';

export default function SettingsScreen() {
  const router = useRouter();
  const closeSettings = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/(home)/today-hub');
  };
  const { profile, updateProfile } = useUser();
  const dateFormat = normalizeRecoveryDateFormat(profile.dateFormat);
  const { notificationPreferences, updateNotificationPrefs } = useEngagement();
  const dailyTime = notificationPreferences?.dailyCheckInTime ?? DEFAULT_DAILY_CHECK_IN_TIME;
  const [timeOverride, setTimeDraft] = useState<string>();
  const timeDraft = timeOverride ?? displayDailyCheckInTime(dailyTime);
  const [timeError,setTimeError]=useState('');
  const [timeSaved,setTimeSaved]=useState(false);
  const saveCheckInTime=()=>{
    const time=normalizeDailyCheckInTime(timeDraft);
    if(!time){setTimeError('Enter a time such as 7:30 AM or 19:30.');setTimeSaved(false);return;}
    updateNotificationPrefs({dailyCheckInTime:time});
    setTimeDraft(undefined);setTimeError('');setTimeSaved(true);
  };
  const {
    isPremium,
  } = useSubscription();
  const { openPremiumPaywall } = useOpenPremiumPaywall();
  const {
    intensity,
    setIntensity,
    isPaused,
    todayNotificationCount,
    effectiveMaxPerDay,
    pauseNotifications,
    resumeNotifications,
    isPermissionGranted,
  } = useNotifications();
  const { providerModeEnabled } = useProviderMode();

  const privacyControls = profile.privacyControls ?? {
    isAnonymous: false,
    shareProgress: false,
    shareMood: false,
    allowCommunityMessages: false,
  };

  const handleTogglePrivacy = (key: keyof PrivacyControls) => {
    Haptics.selectionAsync();
    updateProfile({ privacyControls: { ...privacyControls, [key]: !privacyControls[key] } });
  };

  return (
    <View style={styles.wrapper} testID="settings-page">
      <Stack.Screen
        options={{
          title: 'Settings',
          headerTitle: () => null,
          headerBackVisible: false,
          headerStyle: { backgroundColor: settingsCanvas },
          contentStyle: { backgroundColor: settingsCanvas },
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" testID="settings-back"
              onPress={closeSettings} style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.65 }]}>
              <ChevronLeft size={26} color={Colors.text} />
            </Pressable>
          ),
          headerTintColor: Colors.text,
        }}
      />
      <ScreenScrollView
        scrollToTopOnFocus={false}
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text testID="settings-page-heading" accessibilityRole="header" style={styles.pageHeading}>Settings</Text>
        <Text accessibilityRole="header" style={[styles.sectionLabel, { marginTop: 20 }]}>ACCOUNT</Text>
        <FieldGuideAccountSettings />
        {/* Subscription */}
        <Text accessibilityRole="header" style={[styles.sectionLabel, styles.sectionSpacing]}>SUBSCRIPTION</Text>
        {isPremium ? (
          <View style={styles.premiumActiveCard} testID="settings-premium-active">
            <View style={styles.premiumActiveRow}>
              <Crown size={20} color={Colors.textMuted} />
              <View style={{ flex: 1 }}>
                <Text style={styles.premiumActiveTitle}>{Platform.OS === 'web' && process.env.EXPO_PUBLIC_RR_BUILD_PREVIEW === '1' ? 'Premium active (preview)' : 'Premium active'}</Text>
                <Text style={styles.premiumActiveSubtitle}>
                  Full access to insights, programs, practice tools & more
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <Text style={styles.subscriptionStatusFree} testID="settings-subscription-status">
            Subscription status: Free
          </Text>
        )}
        <View style={styles.groupCard}>
          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.85 }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/subscription-plans' as any);
            }}
            testID="settings-plans-benefits"
          >
            <View style={styles.settingLeft}>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Plans & benefits</Text>
                <Text style={styles.settingValue}>
                  See Free vs Premium side by side
                </Text>
              </View>
            </View>
            {isPremium ? (
              <View style={styles.plansBenefitsPlansPill} testID="settings-premium-plans-link">
                <Text style={styles.plansBenefitsPlansPillText}>Plans</Text>
              </View>
            ) : (
              <ChevronRight size={16} color={Colors.textMuted} />
            )}
          </Pressable>

          {!isPremium ? (
            <>
              <View style={styles.groupSeparator} />
              <Pressable
                style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.85 }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  if (Platform.OS === 'web') {
                    router.push({ pathname: '/settings-action', params: { action: 'upgrade' } });
                  } else {
                    void openPremiumPaywall();
                  }
                }}
                testID="settings-upgrade"
              >
                <View style={styles.settingLeft}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.settingLabel}>Upgrade to Premium</Text>
                    <Text style={styles.settingValue}>Pricing & subscribe</Text>
                  </View>
                </View>
                <ChevronRight size={16} color={Colors.textMuted} />
              </Pressable>
            </>
          ) : null}

          <View style={styles.groupSeparator} />
          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.85 }]}
            onPress={() => router.push({ pathname: '/settings-action', params: { action: 'manage' } })}
          >
            <View style={styles.settingLeft}>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Manage in store</Text>
                <Text style={styles.settingValue}>
                  {Platform.OS === 'ios'
                    ? 'App Store subscriptions'
                    : Platform.OS === 'android'
                      ? 'Google Play subscriptions'
                      : 'Subscription management'}
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color={Colors.textMuted} />
          </Pressable>

          <View style={styles.groupSeparator} />
          <Pressable
            style={({ pressed }) => [styles.settingRow, pressed && { opacity: 0.85 }]}
            onPress={() => router.push({ pathname: '/settings-action', params: { action: 'restore' } })}
            testID="settings-restore"
          >
            <View style={styles.settingLeft}>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Restore purchases</Text>
                <Text style={styles.settingValue}>
                  If you subscribed on another device
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color={Colors.textMuted} />
          </Pressable>
        </View>

        <Text accessibilityRole="header" style={[styles.sectionLabel, styles.sectionSpacing]}>PREFERENCES</Text>
        <DailyPledgeSettings />
        <SettingsDisclosure title="Date Format" summary={dateFormat} testID="settings-date-format">
          <Text style={styles.settingValue}>Choose how you see and enter dates.</Text>
          <View style={styles.dateChoices}>
            {RECOVERY_DATE_FORMATS.map((format) => (
              <SettingsChoice key={format} label={format} selected={dateFormat === format}
                onPress={() => updateProfile({ dateFormat: format })} />
            ))}
          </View>
          <Text style={styles.settingValue} accessibilityLiveRegion="polite">Example: {formatRecoveryDate('2026-10-25', dateFormat)}</Text>
        </SettingsDisclosure>
        <View style={styles.groupCard} testID="settings-share-progress">
          <View style={styles.groupRow}>
            <View style={styles.groupRowLeft}>
              <View
                style={styles.settingIcon}
              >
                <BarChart3 size={17} color={Colors.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Share Progress</Text>
                <Text style={styles.settingValue}>
                  Let trusted contacts see your milestones
                </Text>
              </View>
            </View>
            <Switch
              accessibilityLabel="Share Progress"
              value={privacyControls.shareProgress}
              onValueChange={() => handleTogglePrivacy('shareProgress')}
              trackColor={{ false: Colors.surface, true: '#C9CDD1' }}
              thumbColor={
                privacyControls.shareProgress ? '#364454' : Colors.textMuted
              }
            />
          </View>
        </View>

        <Text accessibilityRole="header" style={[styles.sectionLabel, styles.sectionSpacing]}>PUBLISHING</Text>
        <View style={styles.groupCard}>

          {isCommunityFeatureEnabled ? (
            <>
              <View style={styles.groupRow}>
                <View style={styles.groupRowLeft}>
                  <View
                    style={styles.settingIcon}
                  >
                    <MessageCircle size={17} color={Colors.textMuted} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.settingLabel}>Direct messages</Text>
                    <Text style={styles.settingValue}>
                      Allow peers to message you
                    </Text>
                  </View>
                </View>
                <Switch
                  value={privacyControls.allowCommunityMessages}
                  onValueChange={() =>
                    handleTogglePrivacy('allowCommunityMessages')
                  }
                  trackColor={{ false: Colors.surface, true: '#C9CDD1' }}
                  thumbColor={
                    privacyControls.allowCommunityMessages
                      ? '#364454'
                      : Colors.textMuted
                  }
                />
              </View>
            </>
          ) : null}
          {isCommunityFeatureEnabled && <View style={styles.groupSeparator} />}
          <View style={styles.guideInset}>
            <GuideRow surface={neutralSettingSurface} title="How We Publish" detail="Privacy notices and editorial standards"
              testID="settings-how-we-publish"
              onPress={() => router.push({pathname:'/recovery-guide',params:{id:'reading-privacy'}})} />
          </View>
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 28 }]}>LEGAL</Text>
        <View style={styles.groupCard}>
          <Pressable
            style={({ pressed }) => [styles.groupRow, pressed && { opacity: 0.85 }]}
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/privacy-policy' as never);
            }}
            testID="settings-privacy-policy"
          >
            <View style={styles.groupRowLeft}>
              <View style={styles.settingIcon}>
                <FileText size={17} color={Colors.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Privacy Policy</Text>
                <Text style={styles.settingValue}>Full policy: what we collect, store, share, and your rights</Text>
              </View>
            </View>
            <ChevronRight size={16} color={Colors.textMuted} />
          </Pressable>
          <View style={styles.groupSeparator} />
          <Pressable
            style={({ pressed }) => [styles.groupRow, pressed && { opacity: 0.85 }]}
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/terms-of-service' as never);
            }}
            testID="settings-terms"
          >
            <View style={styles.groupRowLeft}>
              <View style={styles.settingIcon}>
                <Scale size={17} color={Colors.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Terms of Service</Text>
                <Text style={styles.settingValue}>Acceptance, not medical advice, purchases</Text>
              </View>
            </View>
            <ChevronRight size={16} color={Colors.textMuted} />
          </Pressable>
        </View>

        {/* Security */}
        <Text style={[styles.sectionLabel, { marginTop: 28 }]}>SECURITY</Text>
        <Pressable
          style={({ pressed }) => [
            styles.settingRow,
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/security-settings' as any);
          }}
          testID="security-settings-link"
        >
          <View style={styles.settingLeft}>
            <View
              style={styles.settingIcon}
            >
              <Lock size={17} color={Colors.textMuted} />
            </View>
            <View>
              <Text style={styles.settingLabel}>Security</Text>
              <Text style={styles.settingValue}>
                PIN, security level, audit log
              </Text>
            </View>
          </View>
          <ChevronRight size={16} color={Colors.textMuted} />
        </Pressable>

        {/* Notifications */}
        <Text style={[styles.sectionLabel, { marginTop: 28 }]}>
          NOTIFICATIONS
        </Text>
        <View style={styles.groupCard}>
          <View style={styles.groupRow}>
            <View style={styles.groupRowLeft}>
              <View
                style={styles.settingIcon}
              >
                {notificationPreferences?.enabled ? (
                  <Bell size={17} color={Colors.textMuted} />
                ) : (
                  <BellOff size={17} color={Colors.textMuted} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>
                  Notifications{' '}
                  {notificationPreferences?.enabled ? 'On' : 'Off'}
                </Text>
                <Text style={styles.settingValue}>
                  Daily reminders and check-in prompts
                </Text>
              </View>
            </View>
            <Switch
              accessibilityLabel="Notifications"
              value={notificationPreferences?.enabled ?? false}
              onValueChange={(val) => {
                Haptics.selectionAsync();
                if (!val) {
                  updateNotificationPrefs({ enabled: false });
                  return;
                }
                if (Platform.OS !== 'web' && !isPermissionGranted) {
                  router.push({ pathname: '/settings-action', params: { action: 'notifications' } });
                  return;
                }
                updateNotificationPrefs({ enabled: true });
              }}
              trackColor={{ false: Colors.surface, true: '#C9CDD1' }}
              thumbColor={
                notificationPreferences?.enabled
                  ? '#364454'
                  : Colors.textMuted
              }
            />
          </View>

          {!isPermissionGranted && <Pressable accessibilityRole="button" style={styles.settingRow}
            onPress={() => router.push({ pathname: '/settings-action', params: { action: 'notifications' } })}>
            <View style={styles.settingLeft}><View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Notification permissions</Text>
              <Text style={styles.settingValue}>{Platform.OS === 'web' ? 'Available in the mobile app' : 'Allow reminders on this device'}</Text>
            </View></View>
            <ChevronRight size={16} color={Colors.textMuted}/>
          </Pressable>}
          {Platform.OS === 'web' && <Text style={styles.settingValue}>Preferences save in this browser. Only the mobile app can deliver reminders.</Text>}
          {([
            ['morningCheckin', 'Daily check-in'],
            ['eveningReflection', 'Evening reflection'],
            ['milestoneReminders', 'Milestone reminders'],
            ['riskBasedAlerts', 'Missed check-in nudge'],
          ] as const).map(([key,label])=>(
            <React.Fragment key={key}>
              <View style={styles.groupSeparator}/>
              <View style={styles.groupRow}>
                <View style={styles.groupRowLeft}><Text style={styles.settingLabel}>{label}</Text></View>
                <Switch accessibilityLabel={label} value={!!notificationPreferences?.enabled && !!notificationPreferences?.[key]}
                  disabled={!notificationPreferences?.enabled}
                  onValueChange={value => updateNotificationPrefs({[key]:value})}
                  trackColor={{false:Colors.surface,true:'#C9CDD1'}}
                  thumbColor={notificationPreferences?.enabled&&notificationPreferences?.[key]?'#364454':Colors.textMuted}/>
              </View>
              {key==='morningCheckin'&&notificationPreferences?.enabled&&notificationPreferences.morningCheckin&&
                <View style={{paddingHorizontal:14,paddingBottom:14,gap:7}}>
                  <Text style={styles.settingValue}>Reminder time (your local time)</Text>
                  <TextInput testID="daily-check-in-reminder-time" accessibilityLabel="Daily check-in reminder time"
                    value={timeDraft} onChangeText={value=>{setTimeDraft(value);setTimeError('');setTimeSaved(false);}}
                    maxLength={12} autoCorrect={false} autoCapitalize="characters" placeholder="8:00 AM"
                    onSubmitEditing={saveCheckInTime} style={styles.input} />
                  <SettingsChoice label="Save reminder time" onPress={saveCheckInTime}/>
                  {!!timeError&&<Text style={styles.error} accessibilityLiveRegion="polite">{timeError}</Text>}
                  {timeSaved&&<Text style={styles.settingValue} accessibilityLiveRegion="polite">Reminder time saved.</Text>}
                </View>}
            </React.Fragment>
          ))}
        </View>

        {/* Notification Intensity */}
        {notificationPreferences?.enabled && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
              NOTIFICATION INTENSITY
            </Text>
            <View style={styles.intensityContainer}>
              {(
                Object.keys(
                  NOTIFICATION_INTENSITY_CONFIG,
                ) as NotificationIntensity[]
              ).map((level) => {
                const config = NOTIFICATION_INTENSITY_CONFIG[level];
                const isActive = intensity === level;
                return (
                  <Pressable
                    key={level}
                    style={[
                      styles.intensityOption,
                      isActive && styles.intensityOptionActive,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setIntensity(level as NotificationIntensityLevel);
                    }}
                  >
                    <Text
                      style={[
                        styles.intensityLabel,
                        isActive && styles.intensityLabelActive,
                      ]}
                    >
                      {config.label}
                    </Text>
                    <Text style={styles.intensityDesc}>
                      {config.description}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.frequencyRow}>
              <Gauge size={14} color={Colors.textMuted} />
              <Text style={styles.frequencyText}>
                Today: {todayNotificationCount}/{effectiveMaxPerDay}{' '}
                notifications
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.settingRow,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                if (isPaused) {
                  resumeNotifications();
                } else {
                  pauseNotifications(4);
                }
              }}
            >
              <View style={styles.settingLeft}>
                <View
                  style={styles.settingIcon}
                >
                  {isPaused ? (
                    <PlayCircle size={17} color={Colors.textMuted} />
                  ) : (
                    <PauseCircle size={17} color={Colors.textMuted} />
                  )}
                </View>
                <View>
                  <Text style={styles.settingLabel}>
                    {isPaused
                      ? 'Resume Notifications'
                      : 'Pause for 4 Hours'}
                  </Text>
                  <Text style={styles.settingValue}>
                    {isPaused
                      ? 'Notifications are currently paused'
                      : 'Take a break from reminders'}
                  </Text>
                </View>
              </View>
            </Pressable>
          </>
        )}

        <Text accessibilityRole="header" style={[styles.sectionLabel, { marginTop: 28 }]}>COLOR SCHEME</Text>
        <GuideRow surface={neutralSettingSurface} title="Preview designs" detail="Choose the colors and layout you like."
          testID="settings-color-scheme" onPress={() => router.push('/field-design')} />

        <Text accessibilityRole="header" style={[styles.sectionLabel, { marginTop: 28 }]}>CONTACT US</Text>
        <GuideRow surface={neutralSettingSurface} title="Contact RecoveryRoad" detail="Product help, not a crisis service"
          testID="settings-contact" onPress={() => router.push({pathname:'/recovery-guide',params:{id:'contact'}})} />

        {providerModeEnabled && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: 28 }]}>
              OPTIONAL WORKSPACE
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.settingRow,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/provider-portal' as any);
              }}
            >
              <View style={styles.settingLeft}>
                <View
                  style={styles.settingIcon}
                >
                  <Building2 size={17} color={Colors.textSecondary} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Care partner workspace</Text>
                  <Text style={styles.settingValue}>
                    Optional summaries someone you trust can view with your consent
                  </Text>
                </View>
              </View>
              <ChevronRight size={16} color={Colors.textMuted} />
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.settingRow,
                pressed && { opacity: 0.85 },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/enterprise-dashboard' as any);
              }}
            >
              <View style={styles.settingLeft}>
                <View
                  style={styles.settingIcon}
                >
                  <Building2 size={17} color={Colors.textSecondary} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Enterprise Dashboard</Text>
                  <Text style={styles.settingValue}>
                    Analytics, reports, billing & white label
                  </Text>
                </View>
              </View>
              <ChevronRight size={16} color={Colors.textMuted} />
            </Pressable>
          </>
        )}

        <Text accessibilityRole="header" style={[styles.sectionLabel, { marginTop: 28 }]}>CLEAR DATA</Text>
        <GuideRow surface={neutralSettingSurface} title="Reset Local Diagnostics" detail="Clear logs and caches without deleting recovery entries."
          testID="settings-clear-local-diagnostics" onPress={() => router.push({ pathname: '/settings-data', params: { action: 'diagnostics' } })} />

        <Text testID="settings-delete-heading" accessibilityRole="header" style={[styles.sectionLabel, { marginTop: 28, color: accountDanger }]}>DELETE ACCOUNT</Text>
        <GuideRow surface={neutralSettingSurface} title="Remove all app data" detail="Review what will be erased from this device." textColor={accountDanger}
          testID="settings-remove-all-app-data" onPress={() => router.push({ pathname: '/settings-data', params: { action: 'erase' } })} />

        {SHOW_SETTINGS_ACCOUNT_SECTION ? <SettingsAccountSection /> : null}

        <View style={{ height: 40 }} />
      </ScreenScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: settingsCanvas,
  },
  backButton: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'flex-start' },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  pageHeading: {
    fontSize: 38,
    lineHeight: 46,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 4,
  },
  sectionSpacing: { marginTop: 28 },
  input: { ...neutralSettingSurface, borderWidth: 1, borderRadius: 10, color: Colors.text, padding: 12, minHeight: 44, fontSize: 16 },
  error: { color: Colors.danger, fontSize: 14 },
  dateChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  guideInset: {
    padding: 10,
  },
  sectionLabel: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 0.65,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  subscriptionStatusFree: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  groupCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 4,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  groupRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  groupSeparator: {
    height: 0.5,
    backgroundColor: Colors.border,
    marginLeft: 48,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardBackground,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 1,
  },
  settingValue: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  supportLinksColumn: {
    marginTop: 6,
    gap: 10,
    alignSelf: 'stretch',
  },
  supportLinkText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    textDecorationLine: 'underline',
  },
  intensityContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  intensityOption: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  intensityOptionActive: {
    borderColor: '#364454',
    backgroundColor: '#F1F3F5',
  },
  intensityLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  intensityLabelActive: {
    color: Colors.text,
  },
  intensityDesc: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 14,
  },
  frequencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  frequencyText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  premiumActiveCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: neutralSettingSurface.borderColor,
  },
  premiumActiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  premiumActiveTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  premiumActiveSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  plansBenefitsPlansPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  plansBenefitsPlansPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
});
