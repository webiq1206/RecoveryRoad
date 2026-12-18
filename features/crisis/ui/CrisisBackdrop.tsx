import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { reviewPalette as palette } from '../../../constants/reviewPalette';

const colors = {
  urgent: ['#E0E6FA', '#D7E0F8', '#C5D2F4'],
  indigo: [palette.lavender, '#E0E7FC', '#CFDAFA'],
  blue: [palette.ice, '#DAE9FC', '#C3DCF4'],
  teal: ['#E7F6F4', '#D4F0EC', '#B9E5E2'],
  violet: [palette.lavender, '#E5DDF7', '#D7C9F0'],
} as const;

// Purely decorative: never intercepts touches or appears in the accessibility tree.
export function CrisisBackdrop({ tone = 'indigo' }: { tone?: keyof typeof colors }) {
  const [ground, wave, line] = colors[tone];
  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden style={[StyleSheet.absoluteFill, { backgroundColor: ground, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 420 260" preserveAspectRatio="xMidYMax slice">
        <Circle cx="354" cy="32" r="58" fill="#FFFFFF" opacity={0.52} />
        <Circle cx="354" cy="32" r="79" stroke={line} strokeWidth="1" fill="none" />
        <Path d="M0 194 Q 75 150 167 194 T 420 166 V 260 H 0 Z" fill={wave} />
        <Path d="M-8 198 Q 75 154 167 198 T 428 170 M-8 213 Q 75 169 167 213 T 428 185" fill="none" stroke={line} strokeWidth="2" />
      </Svg>
    </View>
  );
}
