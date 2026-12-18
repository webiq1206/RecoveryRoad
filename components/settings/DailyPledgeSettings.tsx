import React, { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import Colors from '../../constants/colors';
import { useUser } from '../../core/domains/useUser';
import { DAILY_PLEDGE_MAX_LENGTH, DEFAULT_DAILY_PLEDGE, getPledgeText } from '../../utils/dailyPledge';
import { neutralSettingSurface, SettingsChoice, SettingsDisclosure } from './NeutralSettingsControls';

export function DailyPledgeSettings() {
  const { profile, updateProfile } = useUser();
  const current = getPledgeText(profile.dailyPledgeText);
  const [editedText, setDraft] = useState<string>();
  const draft = editedText ?? current;
  const [saved, setSaved] = useState(false);
  return <SettingsDisclosure title="Daily Pledge" summary="Edit your pledge" testID="settings-daily-pledge">
    <Text style={s.secondary}>Make it your own. Changes apply to future pledges, not one you’ve already accepted.</Text>
    <TextInput accessibilityLabel="Daily Pledge text" multiline maxLength={DAILY_PLEDGE_MAX_LENGTH}
      style={s.field} value={draft} onChangeText={value => { setDraft(value); setSaved(false); }} />
    <SettingsChoice label="Save pledge" disabled={!draft.trim() || draft.trim() === current} onPress={() => {
      updateProfile({ dailyPledgeText: draft.trim() });
      setDraft(undefined);
      setSaved(true);
    }} />
    {current !== DEFAULT_DAILY_PLEDGE && <SettingsChoice label="Use default pledge" onPress={() => {
      updateProfile({ dailyPledgeText: undefined });
      setDraft(undefined);
      setSaved(true);
    }} />}
    {saved && <Text style={s.secondary} accessibilityLiveRegion="polite">Pledge saved.</Text>}
  </SettingsDisclosure>;
}

const s=StyleSheet.create({
  secondary:{fontSize:14,color:Colors.textSecondary,lineHeight:20},
  field:{...neutralSettingSurface,borderWidth:1,borderRadius:10,color:Colors.text,fontSize:16,padding:12,minHeight:92,textAlignVertical:'top'},
});
