import React from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { DEFAULT_RECOVERY_DATE_FORMAT, formatRecoveryDate, maskRecoveryDateInput, type RecoveryDateFormat } from '../utils/recoveryDateFormat';
import { reviewPalette as pastel } from '../constants/reviewPalette';


const tone=(name:string,fallback:string)=>Platform.OS==='web'?`var(--fg-${name}, ${fallback})`:fallback;
export const previewStyles = StyleSheet.create({
  screen: { backgroundColor: tone('canvas',pastel.canvas), flex: 1 },
  content: { padding: 22, paddingBottom: 36, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  hero: { color: tone('ink',pastel.ink), fontSize: 40, lineHeight: 46, fontWeight: '800', letterSpacing: -1.8 },
  section: { color: tone('ink',pastel.ink), fontSize: 21, fontWeight: '700' },
  text: { color: tone('muted',pastel.secondary), fontSize: 16, lineHeight: 24 },
  small: { color: tone('muted',pastel.secondary), fontSize: 13, lineHeight: 20 },
  caption: { color: tone('accent',pastel.green), fontSize: 13, letterSpacing: 1.5, fontWeight: '800' },
  card: { backgroundColor: tone('paper',pastel.paper), borderColor: tone('line',pastel.frame), borderWidth: 1, borderRadius: 22, padding: 18, gap: 11 },
  mintCard: { backgroundColor: tone('mint',pastel.mint), borderColor: tone('line',pastel.mintLine) },
  lavenderCard: { backgroundColor: tone('violet',pastel.lavender), borderColor: tone('line',pastel.lilacLine) },
  iceCard: { backgroundColor: tone('ice',pastel.ice), borderColor: tone('line',pastel.iceLine) },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  button: { minHeight: 50, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: tone('fill',pastel.green), borderColor: tone('fill',pastel.green), borderWidth: 1 },
  quiet: { backgroundColor: tone('paper',pastel.paper), borderColor: tone('line',pastel.greenLine) },
  chosen: { backgroundColor: tone('violet',pastel.lavender), borderColor: tone('line',pastel.purpleLine) },
  buttonText: { color: pastel.paper, textAlign: 'center', fontSize: 16, fontWeight: '800' },
  quietText: { color: tone('accent',pastel.green) },
  chosenGreen: { backgroundColor: '#22674C', borderColor: '#174C38' },
  chosenGreenText: { color: '#FFFFFF' },
  chosenText: { color: tone('accent',pastel.purple) },
  field: { borderColor: tone('line',pastel.greenLine), borderWidth: 1, borderRadius: 12, color: tone('ink',pastel.ink), minHeight: 50, padding: 12, fontSize: 17 },
  error: { color: tone('error',pastel.error), fontSize: 15 },
});
export function PreviewButton({ label, onPress, quiet, selected, selectedTone, whiteChoice, disabled, testID, accessibilityLabel, surface }: {
  label: string; accessibilityLabel?: string; onPress: () => void; quiet?: boolean; selected?: boolean; selectedTone?: 'green'; whiteChoice?: boolean; disabled?: boolean; testID?: string; surface?: {backgroundColor:string;borderColor:string;textColor:string};
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled: !!disabled, ...(selected === undefined ? {} : { selected }) }}
      {...(Platform.OS === 'web' && selected !== undefined ? { 'aria-pressed': selected } : {})}
      testID={testID} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [previewStyles.button, quiet && previewStyles.quiet, selected && previewStyles.chosen,
        selected && selectedTone === 'green' && previewStyles.chosenGreen,
        whiteChoice && {backgroundColor: selected ? '#284BB4' : '#FFFFFF',borderColor: selected ? '#284BB4' : '#93A4BE'},
        surface && {backgroundColor:surface.backgroundColor,borderColor:surface.borderColor},
        (pressed || disabled) && { opacity: disabled ? 0.55 : 0.8 }]}>
      <Text style={[previewStyles.buttonText, quiet && previewStyles.quietText, selected && previewStyles.chosenText, selected && selectedTone === 'green' && previewStyles.chosenGreenText, whiteChoice && {color:selected ? '#FFFFFF' : '#000000'}, surface && {color:surface.textColor}]}>{label}</Text>
    </Pressable>
  );
}
export function PreviewDateInput({ value, onChange, format = DEFAULT_RECOVERY_DATE_FORMAT, testID = 'recovery-start-date' }: { value: string; onChange: (s: string) => void; format?: RecoveryDateFormat; testID?: string }) {
  return <View style={{ gap: 5 }}>
    <Text style={previewStyles.small}>Start date ({format})</Text>
    <TextInput value={value} onChangeText={raw=>onChange(maskRecoveryDateInput(raw, value, format))} inputMode="numeric" accessibilityLabel={`Start date, ${format}`}
      style={previewStyles.field} placeholder={formatRecoveryDate('2026-10-25', format)} placeholderTextColor={pastel.secondary}
      maxLength={10} autoCorrect={false} autoCapitalize="none" testID={testID} />
  </View>;
}
