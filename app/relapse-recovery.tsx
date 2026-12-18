import { MyWhyShortcut } from '../components/MyWhy';
import React, { useState, useMemo, useRef, useCallback, type ComponentType } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from 'react-native';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { PreviewButton } from '../components/PreviewRecoveryUI';
import * as Haptics from 'expo-haptics';
import { HeartCrack, Target, Brain, Shield, Users, ArrowRight } from 'lucide-react-native';

import { slipTones } from '../constants/fieldGuideToolTones';
import Colors from '../constants/colors';
import { useRelapse } from '../core/domains/useRelapse';
import { useAppStore } from '../stores/useAppStore';
import { useSubscription } from '../providers/SubscriptionProvider';

type WhatHappenedId = 'alcohol' | 'drugs' | 'gambling' | 'food' | 'pornography' | 'other';
type WhenId = 'morning' | 'afternoon' | 'evening' | 'night';
type WhereId = 'home' | 'work' | 'social';
type WereYouId = 'alone' | 'with_friends';
type TriggerId = 'access' | 'conflict' | 'stress' | 'lonely' | 'bored' | 'other';
type ThinkingId = 'just_one' | 'can_control' | 'deserve' | 'dont_care' | 'nobody_will_know' | 'other';
type DuringId = 'tried_stop' | 'paused' | 'went_all_in';
type AfterHaveYouId = 'sponsor' | 'messaged_friend' | 'meeting' | 'grounding' | 'journal' | 'did_nothing';
type EmotionId =
  | 'ashamed'
  | 'numb'
  | 'anxious'
  | 'overwhelmed'
  | 'hopeless'
  | 'angry'
  | 'guilty'
  | 'relieved';

const WHAT_HAPPENED: { id: WhatHappenedId; label: string }[] = [
  { id: 'alcohol', label: 'Alcohol' },
  { id: 'drugs', label: 'Drugs' },
  { id: 'gambling', label: 'Gambling' },
  { id: 'food', label: 'Food' },
  { id: 'pornography', label: 'Pornography' },
  { id: 'other', label: 'Other' },
];

const WHEN_OPTIONS: { id: WhenId; label: string }[] = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
  { id: 'night', label: 'Night' },
];

const WHERE_OPTIONS: { id: WhereId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'social', label: 'Social Setting' },
];

const WERE_YOU_OPTIONS: { id: WereYouId; label: string }[] = [
  { id: 'alone', label: 'Alone' },
  { id: 'with_friends', label: 'With Friends' },
];

const WHAT_THINKING: { id: ThinkingId; label: string }[] = [
  { id: 'just_one', label: "Just one won't hurt" },
  { id: 'can_control', label: 'I can control it' },
  { id: 'deserve', label: 'I deserve this' },
  { id: 'dont_care', label: "I don't care anymore" },
  { id: 'nobody_will_know', label: 'Nobody will know' },
  { id: 'other', label: 'Other' },
];

const WHAT_HAPPENED_DURING: { id: DuringId; label: string }[] = [
  { id: 'tried_stop', label: 'I tried to stop' },
  { id: 'paused', label: 'I paused or hesitated' },
  { id: 'went_all_in', label: 'I went all in' },
];

const AFTER_HAVE_YOU: { id: AfterHaveYouId; label: string }[] = [
  { id: 'sponsor', label: 'Called sponsor' },
  { id: 'messaged_friend', label: 'Messaged friend' },
  { id: 'meeting', label: 'Joined a meeting' },
  { id: 'grounding', label: 'Grounding exercise' },
  { id: 'journal', label: 'Journal entry' },
  { id: 'did_nothing', label: 'Did Nothing' },
];

const TRIGGERS: { id: TriggerId; label: string }[] = [
  { id: 'access', label: 'Easy access / opportunity' },
  { id: 'conflict', label: 'Conflict or argument' },
  { id: 'stress', label: 'Stress / pressure' },
  { id: 'lonely', label: 'Lonely / disconnected' },
  { id: 'bored', label: 'Bored / unstructured time' },
  { id: 'other', label: 'Something else' },
];

type LucideIcon = ComponentType<{ size: number; color: string }>;

function SetbackSuggestedActionCard({
  icon: Icon,
  title,
  subtitle,
  actionLabel,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  /** Second line under “Open” (e.g. “Quick journal”). */
  actionLabel: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.cardIcon}>
          <Icon size={20} color={Colors.primary} />
        </View>
        <View style={styles.cardTextColumn}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <Pressable
        style={({ pressed }) => [styles.cardCta, pressed && styles.cardCtaPressed]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        testID={testID}
      >
        <View style={styles.cardCtaLabelStack}>
          <Text style={styles.cardCtaOpenWord}>Open</Text>
          <Text style={styles.cardCtaActionName}>{actionLabel}</Text>
        </View>
        <ArrowRight size={18} color={Colors.primary} style={styles.cardCtaArrow} />
      </Pressable>
    </View>
  );
}

const EMOTIONS: { id: EmotionId; label: string }[] = [
  { id: 'ashamed', label: 'Ashamed' },
  { id: 'numb', label: 'Numb / checked out' },
  { id: 'anxious', label: 'Anxious' },
  { id: 'overwhelmed', label: 'Overwhelmed' },
  { id: 'hopeless', label: 'Hopeless' },
  { id: 'angry', label: 'Frustrated / angry' },
  { id: 'guilty', label: 'Guilty' },
  { id: 'relieved', label: 'Relieved' },
];

export default function RelapseRecoveryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { logRelapse } = useRelapse();
  const logRelapseToCentralStore = useAppStore.use.logRelapse();
  const { isPremium } = useSubscription();

  const [selectedWhatHappened, setSelectedWhatHappened] = useState<WhatHappenedId | null>(null);
  const [selectedWhen, setSelectedWhen] = useState<WhenId | null>(null);
  const [selectedWhere, setSelectedWhere] = useState<WhereId | null>(null);
  const [selectedWereYou, setSelectedWereYou] = useState<WereYouId | null>(null);
  const [selectedTrigger, setSelectedTrigger] = useState<TriggerId | null>(null);
  const [selectedThinking, setSelectedThinking] = useState<ThinkingId | null>(null);
  const [selectedDuring, setSelectedDuring] = useState<DuringId | null>(null);
  const [selectedAfterHaveYou, setSelectedAfterHaveYou] = useState<AfterHaveYouId | null>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionId | null>(null);
  const [hasLogged, setHasLogged] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const scrollToStepsAfterSubmitRef = useRef(false);
  const stepsY = useRef<number | null>(null);
  useFocusEffect(useCallback(() => {
    if (!hasLogged) return;
    const revealSteps = () => {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const steps = document.querySelector('[data-testid="stumble-next-steps"]');
        if (steps?.getClientRects().length) {
          steps.scrollIntoView({block:'start', behavior:'instant'});
          return;
        }
      }
      if (stepsY.current !== null) scrollRef.current?.scrollTo({ y: Math.max(0, stepsY.current - 12), animated: false });
    };
    const frame = requestAnimationFrame(revealSteps);
    // Web modal transitions can restore their saved scroll position after the next frame.
    const restore = Platform.OS === 'web' ? setTimeout(revealSteps, 360) : undefined;
    return () => { cancelAnimationFrame(frame); if (restore) clearTimeout(restore); };
  }, [hasLogged]));

  const canSubmit = useMemo(
    () =>
      selectedWhatHappened != null &&
      selectedWhen != null &&
      selectedWhere != null &&
      selectedWereYou != null &&
      selectedTrigger != null &&
      selectedThinking != null &&
      selectedDuring != null &&
      selectedAfterHaveYou != null &&
      selectedEmotion != null,
    [
      selectedWhatHappened,
      selectedWhen,
      selectedWhere,
      selectedWereYou,
      selectedTrigger,
      selectedThinking,
      selectedDuring,
      selectedAfterHaveYou,
      selectedEmotion,
    ]
  );

  const handleSubmit = () => {
    if (!canSubmit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const whatHappenedLabel = WHAT_HAPPENED.find(w => w.id === selectedWhatHappened)?.label;
    const whenLabel = WHEN_OPTIONS.find(w => w.id === selectedWhen)?.label;
    const whereLabel = WHERE_OPTIONS.find(w => w.id === selectedWhere)?.label;
    const wereYouLabel = WERE_YOU_OPTIONS.find(w => w.id === selectedWereYou)?.label;
    const triggerLabel = TRIGGERS.find(t => t.id === selectedTrigger)?.label;
    const thinkingLabel = WHAT_THINKING.find(t => t.id === selectedThinking)?.label;
    const happenedDuringLabel = WHAT_HAPPENED_DURING.find(d => d.id === selectedDuring)?.label;
    const afterHaveYouLabel = AFTER_HAVE_YOU.find(a => a.id === selectedAfterHaveYou)?.label;
    const emotionalStateLabel = EMOTIONS.find(e => e.id === selectedEmotion)?.label;

    const details = {
      whatHappenedLabel,
      whenLabel,
      whereLabel,
      wereYouLabel,
      triggerLabel,
      thinkingLabel,
      happenedDuringLabel,
      afterHaveYouLabel,
      emotionalStateLabel,
    };

    // Domain: increment relapse count + timeline event, non-judgmental.
    logRelapse(details);

    // Central app store: enrich relapse logs for progress views.
    logRelapseToCentralStore(details);

    scrollToStepsAfterSubmitRef.current = true;
    setHasLogged(true);
  };

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/today');
    }
  };

  return (
    <View testID="fg-log-slip" style={[styles.wrapper, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
      <ScreenScrollView
        scrollToTopOnFocus={!hasLogged}
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerIconWrap}>
          <HeartCrack size={32} color={Colors.danger} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>Log a Slip</Text>
        <Text style={styles.subtitle}>
          This doesn&apos;t erase your work. Let&apos;s understand what happened and choose a next step.
        </Text>

            <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>What happened</Text>
            <View style={styles.pillGrid}>
              {WHAT_HAPPENED.map((item) => {
                const active = item.id === selectedWhatHappened;
                return (
                  <Pressable
                    key={item.id}
                    style={({ pressed }) => [
                      styles.pill,
                      active && styles.pillActive,
                      pressed && styles.pillPressed,
                    ]}
                    onPress={() => setSelectedWhatHappened(item.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                    testID={`relapse-what-${item.id}`}
                  >
                    <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                      {active ? '✓ ' : ''}{item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View></View>

            <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>When</Text>
        <View style={styles.pillGrid}>
          {WHEN_OPTIONS.map((item) => {
            const active = item.id === selectedWhen;
            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedWhen(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-when-${item.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{item.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>Where</Text>
        <View style={styles.pillGrid}>
          {WHERE_OPTIONS.map((item) => {
            const active = item.id === selectedWhere;
            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedWhere(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-where-${item.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{item.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>Were you</Text>
        <View style={styles.pillGrid}>
          {WERE_YOU_OPTIONS.map((item) => {
            const active = item.id === selectedWereYou;
            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedWereYou(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-wereyou-${item.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{item.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>
          What triggered the slip?
        </Text>
        <View style={styles.pillGrid}>
          {TRIGGERS.map((trigger) => {
            const active = trigger.id === selectedTrigger;
            return (
              <Pressable
                key={trigger.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedTrigger(trigger.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-trigger-${trigger.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{trigger.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>
          What were you thinking
        </Text>
        <View style={styles.pillGrid}>
          {WHAT_THINKING.map((item) => {
            const active = item.id === selectedThinking;
            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedThinking(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-thinking-${item.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{item.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>
          What happened during
        </Text>
        <View style={styles.pillGrid}>
          {WHAT_HAPPENED_DURING.map((item) => {
            const active = item.id === selectedDuring;
            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedDuring(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-during-${item.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{item.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>
          After have you
        </Text>
        <View style={styles.pillGrid}>
          {AFTER_HAVE_YOU.map((item) => {
            const active = item.id === selectedAfterHaveYou;
            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedAfterHaveYou(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-after-${item.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{item.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

        <View style={styles.questionCard}><Text accessibilityRole="header" style={styles.sectionLabel}>
          Right now I feel mostly…
        </Text>
        <View style={styles.pillGrid}>
          {EMOTIONS.map((emotion) => {
            const active = emotion.id === selectedEmotion;
            return (
              <Pressable
                key={emotion.id}
                style={({ pressed }) => [
                  styles.pill,
                  active && styles.pillActive,
                  pressed && styles.pillPressed,
                ]}
                onPress={() => setSelectedEmotion(emotion.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                {...(Platform.OS === 'web' ? { 'aria-pressed': active } : {})}
                testID={`relapse-emotion-${emotion.id}`}
              >
                <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
                  {active ? '✓ ' : ''}{emotion.label}
                </Text>
              </Pressable>
            );
          })}
        </View></View>

            {!hasLogged ? (
              <View>
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    !canSubmit && styles.primaryButtonDisabled,
                    canSubmit && pressed && styles.primaryButtonPressed,
                  ]}
                  disabled={!canSubmit}
                  onPress={handleSubmit}
                  testID="relapse-recovery-submit"
                >
                  <Text
                    style={[styles.primaryButtonText, !canSubmit && styles.primaryButtonTextDisabled]}
                  >
                    Record and see next steps
                  </Text>
                </Pressable>
                {!canSubmit && (
                  <Text style={styles.submitHint}>Select an option in each section to continue.</Text>
                )}
              </View>
            ) : null}

            {hasLogged ? (
              <View
                collapsable={false}
                testID="stumble-next-steps"
                style={styles.recoveryStepsSection}
                onLayout={(e) => {
                  const y = e.nativeEvent.layout.y;
                  stepsY.current = y;
                  if (!scrollToStepsAfterSubmitRef.current) return;
                  scrollToStepsAfterSubmitRef.current = false;
                  requestAnimationFrame(() => {
                    scrollRef.current?.scrollTo({
                      y: Math.max(0, y - 12),
                      animated: true,
                    });
                  });
                }}
              >
                <Text style={styles.sectionLabel}>Recovery steps for the next hour</Text>
                <MyWhyShortcut from="slip"/>
                <PreviewButton label="What now?" testID="slip-what-now" surface={{backgroundColor:slipTones.selected,borderColor:slipTones.edge,textColor:slipTones.ink}} onPress={()=>router.push({pathname:'/recovery-guide',params:{id:'stumble'}})}/>
                <SetbackSuggestedActionCard
                  icon={Target}
                  title="Quick journal entry"
                  subtitle="Capture your thoughts about what happened in one short entry."
                  actionLabel="Quick journal"
                  onPress={() => router.push({pathname:'/new-journal',params:{prompt:'What happened just before this, and what could help next time?'}})}
                  testID="relapse-recovery-quick-journal"
                />

                {isPremium ? (
                  <SetbackSuggestedActionCard
                    icon={Brain}
                    title="Build your routine"
                    subtitle="Spend a few minutes in The New You to reinforce routines and coping skills."
                    actionLabel="Open The New You"
                    onPress={() =>
                      router.push({ pathname: '/preview-build', params: { fromSetback: '1' } } as any)
                    }
                    testID="relapse-recovery-rebuild"
                  />
                ) : null}

                <SetbackSuggestedActionCard
                  icon={Shield}
                  title="Ground yourself"
                  subtitle="Pause, regroup, and calm yourself."
                  actionLabel="Grounding exercise"
                  onPress={() => router.push('/crisis-mode' as any)}
                  testID="relapse-recovery-support"
                />

                <SetbackSuggestedActionCard
                  icon={Users}
                  title="Be accountable"
                  subtitle="Contact accountability partner and review commitments."
                  actionLabel="Accountability"
                  onPress={() =>
                    router.push({ pathname: '/stumble-accountability', params: { fromSetback: '1' } } as any)
                  }
                  testID="relapse-recovery-accountability"
                />

                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.secondaryButtonPressed,
                  ]}
                  onPress={handleClose}
                  testID="relapse-recovery-done"
                >
                  <Text style={styles.secondaryButtonText}>I&apos;m ready to continue</Text>
                </Pressable>
              </View>
            ) : null}
      </ScreenScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: slipTones.gradient[1],
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  headerIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: Colors.danger + '10',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  questionCard: { padding: 14, marginBottom: 12, borderRadius: 16, borderWidth: 1, borderColor: Colors.borderLight, backgroundColor: Colors.cardBackground },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 10,
  },
  recoveryStepsSection: {
    marginTop: 28,
  },
  pillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: slipTones.edge,
    backgroundColor: slipTones.gradient[1],
  },
  pillActive: {
    borderColor: slipTones.selectedEdge,
    backgroundColor: slipTones.selected,
  },
  pillPressed: {
    opacity: 0.9,
  },
  pillLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  pillLabelActive: {
    color: slipTones.ink,
    fontWeight: '800',
  },
  primaryButton: {
    marginTop: 28,
    backgroundColor: slipTones.primary,
    borderColor: slipTones.selectedEdge,
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonPressed: {
    opacity: 0.9,
  },
  primaryButtonDisabled: {
    backgroundColor: slipTones.primaryDisabled,
    borderColor: slipTones.edge,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: "#183854",
  },
  primaryButtonTextDisabled: {
    color: "#435B75",
  },
  submitHint: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  secondaryButton: {
    marginTop: 18,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  secondaryButtonPressed: {
    opacity: 0.95,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  card: {
    marginTop: 20,
    backgroundColor: Colors.cardBackground,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardTextColumn: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  cardCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  cardCtaPressed: {
    opacity: 0.92,
  },
  cardCtaLabelStack: {
    flex: 1,
    minWidth: 0,
  },
  cardCtaOpenWord: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  cardCtaActionName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  cardCtaArrow: {
    flexShrink: 0,
  },
});
