import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect, Line } from 'react-native-svg';

type Scene = 'horizon' | 'rhythm' | 'notebook' | 'orbit';
export function RecoveryArt({ scene, large = false }: { scene: Scene; large?: boolean }) {
  const artwork = scene === 'horizon' ? <>
    <Circle cx="132" cy="48" r="34" fill="#A497FA" opacity=".20"/>
    <Circle cx="132" cy="48" r="20" fill="#D8D0FF" opacity=".60"/>
    <Path d="M-10 126 L47 76 L90 115 L129 85 L207 146 V171 H-10Z" fill="#76ADC6" opacity=".26"/>
    <Path d="M-10 152 L51 102 L93 135 L136 104 L206 150 V171 H-10Z" fill="#83ECD5" opacity=".28"/>
    <Path d="M145 170 C63 155 169 142 118 128 C100 123 109 119 133 116" stroke="#C9F5ED" strokeWidth="3" opacity=".7" fill="none" strokeLinecap="round"/>
  </> : scene === 'rhythm' ? <>
    <Circle cx="111" cy="70" r="56" fill="#765CE6" opacity=".21"/>
    <Circle cx="111" cy="70" r="43" fill="none" stroke="#BEB0FF" strokeWidth="1" opacity=".65"/>
    <Circle cx="111" cy="70" r="28" fill="none" stroke="#BEB0FF" strokeWidth="1" opacity=".55"/>
    <Path d="M37 75H76L87 57L101 89L117 49L131 77H180" fill="none" stroke="#ACF3EB" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
    <Circle cx="153" cy="41" r="4" fill="#CBBDFF"/>
  </> : scene === 'notebook' ? <>
    <Circle cx="116" cy="82" r="59" fill="#DCD9FD"/>
    <Path d="M45 48Q78 40 103 60Q124 40 162 48V117Q130 111 103 128Q73 111 45 117Z" fill="#F8F8FF" stroke="#7471C8" strokeWidth="2" strokeLinejoin="round"/>
    <Path d="M103 60V128 M57 65Q81 62 94 73 M57 78Q81 75 94 86 M57 91Q81 88 94 99 M112 73Q132 60 149 65 M112 86Q132 73 149 78 M112 99Q132 86 149 91" fill="none" stroke="#9290DA" strokeWidth="2" strokeLinecap="round"/>
    <Path d="M166 90l10-22 9 4-10 22-11 10z" fill="#5B55B4"/>
    <Circle cx="36" cy="41" r="4" fill="#63AFC6"/>
    <Circle cx="166" cy="35" r="3" fill="#7973DD"/>
  </> : <>
    <Circle cx="109" cy="74" r="54" fill="#D7EEFC"/>
    <Circle cx="109" cy="74" r="39" fill="none" stroke="#6A99C3" strokeWidth="1.5" strokeDasharray="4 5"/>
    <Path d="M100 61c5-7 15-7 18 2 4-9 14-9 18-2 7 13-10 23-18 31-8-8-26-18-18-31z" transform="translate(-9 0)" fill="#5865C1"/>
    <Circle cx="78" cy="98" r="6" fill="#52A99C"/>
    <Circle cx="140" cy="49" r="5" fill="#8C80D5"/>
  </>;
  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={large ? styles.full : styles.illustration}>
    <Svg width="100%" height="100%" viewBox="0 0 194 166" preserveAspectRatio={large ? "xMidYMid slice" : "xMidYMid meet"}>{artwork}</Svg>
  </View>;
}
const styles = StyleSheet.create({
  full: { position: "absolute", inset: 0, width: "100%", height: "100%" },
  illustration: { position:'absolute', right:-6, top:0, width:150, height:132 },
});
