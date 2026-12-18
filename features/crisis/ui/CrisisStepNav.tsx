import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Brain, Eye, Phone, Timer, Wind } from 'lucide-react-native';

import { crisisStyles, CRISIS_COLORS } from './styles';
import type { ToolId } from '../../tools/types';

export type CrisisExerciseId = ToolId | 'focus';

function getStepIcon(step: CrisisExerciseId) {
  switch (step) {
    case 'breathing':
      return Wind;
    case 'focus':
    case 'grounding':
      return Eye;
    case 'urge-timer':
      return Timer;
    case 'reset':
      return Brain;
    case 'connect':
      return Phone;
    default:
      return Phone;
  }
}

const stepNames: Partial<Record<CrisisExerciseId, string>> = {
  breathing: 'Breathe', grounding: 'Ground', 'urge-timer': 'Ride', reset: 'Reset', focus: 'Focus', connect: 'Reach out',
};

export function CrisisStepNav(props: {
  steps: CrisisExerciseId[];
  currentStep: CrisisExerciseId;
  stepIndex: number;
  onGoToStep: (step: CrisisExerciseId) => void;
}) {
  const { steps, currentStep, stepIndex, onGoToStep } = props;

  return (
    <View style={crisisStyles.stepNav}>
      {steps.map((step) => {
        const isActive = step === currentStep;
        const isDone = steps.indexOf(step) < stepIndex;
        const StepIcon = getStepIcon(step);

        return (
          <Pressable
            key={step}
            style={[crisisStyles.stepNavItem, isActive && crisisStyles.stepNavItemActive]}
            onPress={() => onGoToStep(step)}
            accessibilityRole="button"
            accessibilityLabel={stepNames[step] ?? step}
            accessibilityState={{ selected: isActive }}
            testID={`crisis-nav-${step}`}
          >
            <StepIcon size={18} color={isActive || isDone ? CRISIS_COLORS.ACCENT : CRISIS_COLORS.MUTED} />
            <Text style={[crisisStyles.stepNavLabel, isActive && crisisStyles.stepNavLabelActive]}>{stepNames[step] ?? step}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

