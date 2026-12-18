import React from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowRight, Brain } from 'lucide-react-native';

import { RESET_PROMPTS } from './constants';
import { CrisisBackdrop } from './CrisisBackdrop';
import { crisisStyles, CRISIS_COLORS } from './styles';

export function CrisisResetStep(props: {
  companion?: React.ReactNode;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  resetIndex: number;
  onNext: () => void;
}) {
  const { fadeAnim, slideAnim, resetIndex, onNext } = props;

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
        <Text accessibilityRole="header" style={[crisisStyles.stepLabel, crisisStyles.stepNoMargin]}>Reset</Text>
        <Text style={[crisisStyles.stepHint, crisisStyles.stepTextSpacing]}>Read slowly. Let each word sink in.</Text>
        {props.companion}

        <View style={[crisisStyles.crisisResetCardCompact, crisisStyles.stepNoMargin, {gap:36}]}>
          <CrisisBackdrop tone="violet" />
          <View style={[crisisStyles.resetIconBadge, crisisStyles.stepNoMargin]}>
            <Brain size={27} color={CRISIS_COLORS.ACCENT} />
          </View>
          <Text style={crisisStyles.crisisResetPromptCompact}>{RESET_PROMPTS[resetIndex]}</Text>
        </View>

        <Text style={[crisisStyles.crisisResetCounterCompact, crisisStyles.stepNoMargin]}>
          {resetIndex + 1} of {RESET_PROMPTS.length}
        </Text>

        <Pressable
          style={({ pressed }) => [crisisStyles.crisisBigButtonCompact, pressed && crisisStyles.bigButtonPressed]}
          onPress={onNext}
          testID="crisis-next-reset"
        >
          <Text style={crisisStyles.bigButtonText}>{resetIndex < RESET_PROMPTS.length - 1 ? 'Next' : 'Continue'}</Text>
          <ArrowRight size={22} color="#FFFFFF" />
        </Pressable>
      </ScrollView>
    </Animated.View>
  );
}
