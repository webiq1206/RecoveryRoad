import React from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { reviewPalette as palette } from '../../../constants/reviewPalette';
import { CRISIS_BREATH_MAX_CYCLES } from './constants';
import { CrisisBackdrop } from './CrisisBackdrop';
import { crisisStyles, CRISIS_COLORS } from './styles';

export function CrisisBreathingStep(props: {
  companion?: React.ReactNode;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  breathPhase: 'in' | 'hold' | 'out';
  breathTimer: number;
  breathCount: number;
  breathCircleAnim: Animated.Value;
  breathingComplete: boolean;
  onContinue: () => void;
}) {
  const {
    fadeAnim,
    slideAnim,
    breathPhase,
    breathTimer,
    breathCount,
    breathCircleAnim,
    breathingComplete,
    onContinue,
  } = props;

  const breathLabel = breathPhase === 'in' ? 'Breathe In' : breathPhase === 'hold' ? 'Hold' : 'Breathe Out';

  const breathColor = breathPhase === 'out' ? CRISIS_COLORS.TEAL : breathPhase === 'hold' ? palette.purple : palette.green;
  const breathFill = breathPhase === 'out' ? CRISIS_COLORS.TEAL_TINT : breathPhase === 'hold' ? palette.lavender : palette.ice;
  const cycleDisplay = Math.min(breathCount + 1, CRISIS_BREATH_MAX_CYCLES);

  return (
    <Animated.View
      style={[crisisStyles.breathingStepContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={crisisStyles.breathingStepScrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={[crisisStyles.stepLabel, crisisStyles.stepNoMargin]}>Breathe</Text>
        <Text style={[crisisStyles.stepHint, crisisStyles.stepTextSpacing]}>Follow the circle</Text>

        {props.companion}
        <View style={[crisisStyles.featurePanel, crisisStyles.crisisBreathWrapper, crisisStyles.stepNoMargin]}>
          <CrisisBackdrop tone="blue" />
          <View pointerEvents="none" style={crisisStyles.breathOrbit} />
          <Animated.View
            style={[
              crisisStyles.crisisBreathCircle,
              {
                borderColor: breathColor,
                backgroundColor: breathFill,
                transform: [{ scale: breathCircleAnim }],
              },
            ]}
          >
            <Text style={[crisisStyles.crisisBreathPhaseText, { color: breathColor }]}>{breathLabel}</Text>
            <Text style={[crisisStyles.crisisBreathTimerText,{color:palette.ink}]}>{breathTimer}</Text>
          </Animated.View>
        </View>

        <Text style={crisisStyles.breathMetaText}>
          Cycle {cycleDisplay} of {CRISIS_BREATH_MAX_CYCLES}
        </Text>

        {breathingComplete ? (
          <Pressable
            style={({ pressed }) => [crisisStyles.continueBtnComplete, pressed && { opacity: 0.92 }]}
            onPress={onContinue}
            testID="crisis-skip-breathing"
          >
            <Text style={crisisStyles.continueBtnCompleteText}>Continue</Text>
            <ChevronRight size={20} color="#FFFFFF" />
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [crisisStyles.breathContinueRow, crisisStyles.stepNoMargin, pressed && { opacity: 0.65 }]}
            onPress={onContinue}
            hitSlop={{ top: 12, bottom: 12, left: 24, right: 24 }}
            testID="crisis-skip-breathing"
          >
            <Text style={crisisStyles.breathMetaText}>Continue</Text>
            <ChevronRight size={16} color={CRISIS_COLORS.MUTED} />
          </Pressable>
        )}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: '100%',
  },
});
