import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { ChevronDown, ChevronRight } from 'lucide-react-native';
import { useUser } from '../../core/domains/useUser';
import { useAppStore } from '../../stores/useAppStore';
import { formatRecoveryDate, maskRecoveryDateInput, normalizeRecoveryDateFormat, parseRecoveryDate } from '../../utils/recoveryDateFormat';
import Colors from '../../constants/colors';
import { neutralSettingSurface, SettingsChoice } from './NeutralSettingsControls';

const rows = ['Username', 'Start Date'] as const;
type Row = typeof rows[number];

export function FieldGuideAccountSettings() {
  const { profile, updateProfile } = useUser();
  const updateCentral = useAppStore.use.updateUserState();
  const [open, setOpen] = useState<Row | null>(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [switchAfterSave, setSwitchAfterSave] = useState(false);
  const privacy = profile.privacyControls ?? {isAnonymous:true, shareProgress:false, shareMood:false, allowCommunityMessages:false};
  const username = profile.name === 'Anonymous' ? '' : profile.name?.trim() ?? '';
  const format = normalizeRecoveryDateFormat(profile.dateFormat);
  const start = profile.soberDate ? formatRecoveryDate(profile.soberDate, profile.dateFormat) : '';
  const select = (row: Row) => {
    setOpen(open === row ? null : row);
    setError('');
    setSwitchAfterSave(false);
    setName(username);
    setDate(start);
  };
  const setAnonymous = (value: boolean) => {
    if (!value && !username) {
      setOpen('Username');
      setName('');
      setSwitchAfterSave(true);
      setError('');
      return;
    }
    const privacyControls = {...privacy, isAnonymous:value};
    updateProfile({privacyControls});
    updateCentral({privacyControls});
  };
  const saveUsername = () => {
    const next = name.trim();
    if (!next || next.toLowerCase() === 'anonymous') {
      setError('Enter a username other than Anonymous.');
      return;
    }
    const settings = {name:next, privacyControls:{...privacy, isAnonymous:switchAfterSave?false:privacy.isAnonymous}};
    updateProfile(settings);
    updateCentral(settings);
    setOpen(null);
    setSwitchAfterSave(false);
  };
  const saveStart = () => {
    const soberDate = parseRecoveryDate(date, profile.dateFormat);
    if (!soberDate) { setError('Enter a real date that is today or earlier.'); return; }
    updateProfile({soberDate});
    updateCentral({soberDate});
    setOpen(null);
  };
  return <View testID="settings-account-preview" style={s.card}>
    <View style={[s.row,s.group]}>
      <Text style={s.label}>Stay Anonymous</Text>
      <Switch accessibilityLabel="Stay Anonymous" value={privacy.isAnonymous} onValueChange={setAnonymous} trackColor={{false:'#EAECEF',true:'#C9CDD1'}} thumbColor={privacy.isAnonymous?'#364454':Colors.textMuted} testID="settings-stay-anonymous"/>
    </View>
    {rows.map(row=>{
      const expanded = open === row;
      const Arrow = expanded ? ChevronDown : ChevronRight;
      const status = row === 'Username' ? (privacy.isAnonymous ? (username ? 'Hidden' : 'Not set') : username || 'Not set')
        : start || 'Not set';
      return <View key={row} style={s.group}>
        <Pressable accessibilityRole="button" accessibilityLabel={row} accessibilityState={{expanded}}
          style={s.row} onPress={()=>select(row)} testID={'settings-account-'+row.toLowerCase().replace(' ','-')}>
          <Text style={s.label}>{row}</Text>
          <Text numberOfLines={1} style={[s.secondary,s.status]}>{status}</Text>
          <Arrow size={18} color={Colors.textMuted}/>
        </Pressable>
        {expanded && <View style={s.body}>
          {row === 'Username' && <>
            <Text style={s.secondary}>{switchAfterSave?'Choose a username to turn off Anonymous.':'Your username stays on this device and is hidden when Anonymous is on.'}</Text>
            <TextInput testID="settings-username-input" accessibilityLabel="Edit username" value={name} onChangeText={v=>{setName(v);setError('');}}
              maxLength={40} autoCorrect={false} autoCapitalize="none" placeholder="Enter username" style={s.field} />
            <SettingsChoice label="Save username" onPress={saveUsername}/>
          </>}
          {row === 'Start Date' && <>
            <Text style={s.secondary}>Start date ({format})</Text>
            <TextInput value={date} onChangeText={v=>{setDate(maskRecoveryDateInput(v,date,format));setError('');}}
              inputMode="numeric" accessibilityLabel={`Start date, ${format}`} style={s.field}
              placeholder={formatRecoveryDate('2026-10-25',format)} placeholderTextColor={Colors.textMuted}
              maxLength={10} autoCorrect={false} autoCapitalize="none" testID="settings-start-date-input"/>
            <SettingsChoice label="Save start date" onPress={saveStart}/>
          </>}
          {!!error && <Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
        </View>}
      </View>;
    })}
  </View>;
}
const s=StyleSheet.create({
  card:{...neutralSettingSurface,borderWidth:1,borderRadius:14,paddingHorizontal:16,paddingVertical:3,gap:0},
  group:{borderBottomWidth:1,borderBottomColor:neutralSettingSurface.borderColor},
  row:{flexDirection:'row',minHeight:51,alignItems:'center',gap:9},
  label:{fontWeight:'700',fontSize:16,color:Colors.text,flex:1},
  status:{maxWidth:'52%'},
  secondary:{fontSize:14,color:Colors.textSecondary,lineHeight:20},
  error:{fontSize:14,color:Colors.danger},
  field:{...neutralSettingSurface,borderWidth:1,borderRadius:10,color:Colors.text,padding:12,minHeight:44,fontSize:16},
  body:{gap:9,paddingBottom:13},
});
