import { fieldGuideToolTones } from '../../../constants/fieldGuideToolTones';
import React from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { Heart, Phone } from 'lucide-react-native';

import { CrisisBackdrop } from './CrisisBackdrop';
import { crisisStyles, CRISIS_COLORS } from './styles';

export function CrisisLandingStep(props: {
  companion?: React.ReactNode;
  fadeAnim: Animated.Value;
  landingPulse: Animated.Value;
  onCall988: () => void;
}) {
  const { fadeAnim, landingPulse, onCall988 } = props;

  return (
    <Animated.View style={[crisisStyles.landingStepContainer, { opacity: fadeAnim, backgroundColor:fieldGuideToolTones.urgent.card,borderColor:fieldGuideToolTones.urgent.border }]} testID="fg-urgent-landing">
      <CrisisBackdrop tone="urgent"/>
      <View style={crisisStyles.landingHalo}>
        <Animated.View style={[crisisStyles.landingCircle, { opacity: landingPulse }]}>
          <Heart size={35} color={CRISIS_COLORS.ACCENT} />
        </Animated.View>
      </View>
      <Text accessibilityRole="header" style={crisisStyles.landingTitle}>You're safe.</Text>
      <Text style={crisisStyles.landingSubtitle}>
        Support is here.{'\n'}If you’re in immediate danger, call local emergency services.
      </Text>

      {props.companion}
      <Pressable
        style={({ pressed }) => [crisisStyles.emergencyCallBtn, pressed && { opacity: 0.7 }]}
        onPress={onCall988}
        accessibilityRole="button"
        accessibilityLabel="Call 988 Crisis Lifeline"
        testID="crisis-988"
      >
        <Phone size={18} color={CRISIS_COLORS.URGENT} />
        <Text style={crisisStyles.emergencyCallText}>988 Crisis Lifeline</Text>
      </Pressable>
    </Animated.View>
  );
}
