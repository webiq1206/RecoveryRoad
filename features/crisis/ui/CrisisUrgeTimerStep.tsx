import React from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronRight, RotateCcw, Timer } from 'lucide-react-native';

import { CrisisBackdrop } from './CrisisBackdrop';
import { crisisStyles, CRISIS_COLORS } from './styles';

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CrisisUrgeTimerStep(props: {
  companion?: React.ReactNode;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  pulseAnim: Animated.Value;
  urgeSeconds: number;
  urgeRunning: boolean;
  onStart: () => void;
  onReset: () => void;
  onContinue: () => void;
}) {
  const { fadeAnim, slideAnim, pulseAnim, urgeSeconds, urgeRunning, onStart, onReset, onContinue } = props;
  const progress = Math.min(urgeSeconds / 600, 1);

  return (
    <Animated.View
      style={[crisisStyles.crisisStepSingleScrollOuter, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
    >
      <ScrollView
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={crisisStyles.crisisStepFullScrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={[crisisStyles.stepLabel, crisisStyles.stepNoMargin]}>Ride The Wave</Text>
        <Text style={[crisisStyles.stepHint, crisisStyles.stepTextSpacing]}>Cravings peak then fade</Text>
        {props.companion}

        <View style={[crisisStyles.featurePanel, crisisStyles.wavePanel, crisisStyles.stepNoMargin]}>
        <CrisisBackdrop tone="teal" />
        <Animated.View
          style={[crisisStyles.crisisUrgeTimerCircleCompact, { transform: [{ scale: urgeRunning ? pulseAnim : 1 }] }]}
        >
          <Text style={crisisStyles.crisisUrgeTimerTextCompact}>{formatTime(urgeSeconds)}</Text>
          <Text style={crisisStyles.crisisUrgeTimerLabelCompact}>
            {urgeSeconds < 60 ? 'Stay with it' : urgeSeconds < 300 ? "You're doing great" : 'Almost through'}
          </Text>
        </Animated.View>

        <View style={crisisStyles.crisisUrgeProgressBarCompact}>
          <View style={[crisisStyles.urgeProgressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={crisisStyles.crisisUrgeProgressLabelCompact}>Most urges fade within 10-15 minutes</Text>

        </View>

        {!urgeRunning ? (
          <Pressable
            style={({ pressed }) => [crisisStyles.crisisBigButtonCompact, pressed && crisisStyles.bigButtonPressed]}
            onPress={onStart}
            testID="crisis-start-timer"
          >
            <Timer size={20} color="#FFFFFF" />
            <Text style={crisisStyles.bigButtonText}>Start Timer</Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [
              crisisStyles.crisisBigButtonCompact,
              { backgroundColor: CRISIS_COLORS.BORDER },
              pressed && { opacity: 0.8 },
            ]}
            onPress={onReset}
            testID="crisis-reset-timer"
          >
            <RotateCcw size={18} color={CRISIS_COLORS.TXT} />
            <Text style={[crisisStyles.bigButtonText, { color: CRISIS_COLORS.TXT }]}>Reset</Text>
          </Pressable>
        )}

        <Pressable
          style={({ pressed }) => [
            crisisStyles.continueBtn,
            crisisStyles.stepNoMargin,
            pressed && { opacity: 0.7 },
          ]}
          onPress={onContinue}
          testID="crisis-skip-timer"
        >
          <Text style={crisisStyles.continueBtnText}>Continue</Text>
          <ChevronRight size={20} color={CRISIS_COLORS.MUTED} />
        </Pressable>
      </ScrollView>
    </Animated.View>
  );
}
