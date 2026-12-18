import { useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import { useUser } from '../core/domains/useUser';
import { useEngagement } from '../providers/EngagementProvider';
import { useNotifications } from '../providers/NotificationProvider';
import { useQuickCheckInStore } from '../stores/useQuickCheckInStore';
import { addDaysToDateKey, getLocalDateKey } from '../utils/checkInDate';
import type { DailyCheckIn } from '../types';

const retiredDetailedEntries: DailyCheckIn[] = [];

const isExpoGo = Constants.executionEnvironment === 'storeClient';

/** Interval between behavioral trigger evaluations while the app may send immediate local notifications. */
const TICK_MS = 60_000;

/**
 * Periodically evaluates contextual “wellness” notifications (risk, streak, milestones, etc.).
 * Check-in window reminders are handled separately by {@link syncCheckInWindowReminders}.
 */
export function BehavioralNotificationSync() {
  const { evaluateBehavioralTriggers, isPermissionGranted } = useNotifications();
  const { notificationPreferences, streak } = useEngagement();
  const { daysSober } = useUser();
  const [tick, setTick] = useState(0);
  const quickEntries = useQuickCheckInStore(s=>s.entries);
  const loadQuick = useQuickCheckInStore(s=>s.load);
  useEffect(()=>{
    if (Platform.OS !== 'web' && !isExpoGo && notificationPreferences?.enabled && isPermissionGranted) {
      void loadQuick().catch(()=>{});
    }
  },[notificationPreferences?.enabled,isPermissionGranted,loadQuick]);
  const todayKey = getLocalDateKey();
  const lastQuickDay = quickEntries.reduce((last,entry)=>entry.day<=todayKey && entry.day>last ? entry.day : last,'');
  const quickCheckInOverdue = notificationPreferences?.riskBasedAlerts === true && !!lastQuickDay && lastQuickDay < addDaysToDateKey(todayKey,-1);

  useEffect(() => {
    if (Platform.OS === 'web' || isExpoGo) return;
    const id = setInterval(() => setTick((n) => n + 1), TICK_MS);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setTick((n) => n + 1);
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

  const quietStart = notificationPreferences?.quietHoursStart ?? 22;
  const quietEnd = notificationPreferences?.quietHoursEnd ?? 7;
  const currentStreak = streak.currentStreak;

  const prefs = useMemo(
    () => ({
      riskBasedAlerts: false,
      quickCheckInOverdue,
      morningCheckin: false, // The device schedules the chosen Daily Check-in time separately.
      eveningReflection: notificationPreferences?.eveningReflection !== false,
      milestoneReminders: notificationPreferences?.milestoneReminders !== false,
    }),
    [
      quickCheckInOverdue,
      notificationPreferences?.eveningReflection,
      notificationPreferences?.milestoneReminders,
    ],
  );

  const shouldEvaluate =
    Platform.OS !== 'web' &&
    !isExpoGo &&
    notificationPreferences?.enabled === true &&
    isPermissionGranted;

  useEffect(() => {
    if (!shouldEvaluate) return;
    void evaluateBehavioralTriggers(
      retiredDetailedEntries,
      'low',
      currentStreak,
      daysSober,
      quietStart,
      quietEnd,
      prefs,
    );
  }, [
    shouldEvaluate,
    evaluateBehavioralTriggers,
    currentStreak,
    daysSober,
    quietStart,
    quietEnd,
    prefs,
    tick,
  ]);

  return null;
}
