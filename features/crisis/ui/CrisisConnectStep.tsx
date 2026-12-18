import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronRight, Phone } from 'lucide-react-native';

import { crisisStyles, CRISIS_COLORS } from './styles';
import type { EmergencyContact } from '../../../types';

export function CrisisConnectStep(props: {
  companion?: React.ReactNode;
  emergencyContacts: EmergencyContact[];
  onCallContact: (phone: string) => void;
  onTextContact: (phone: string) => void;
  onClose: () => void;
}) {
  const { emergencyContacts, onCallContact, onTextContact, onClose } = props;

  return (
    <View style={crisisStyles.crisisStepSingleScrollOuter}>
      <ScrollView
        style={{flex:1,width:'100%'}}
        contentContainerStyle={crisisStyles.crisisStepFullScrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={[crisisStyles.stepLabel,crisisStyles.stepNoMargin]}>Reach Out</Text>
        <Text style={[crisisStyles.stepHint,crisisStyles.stepTextSpacing]}>You don't have to do this alone</Text>
        {props.companion}
        <View style={{width:'100%',maxWidth:408,gap:36}}>
        {emergencyContacts.length > 0 ? (
          <>
            <Text style={[crisisStyles.connectSectionLabel, crisisStyles.stepNoMargin]}>YOUR CONTACTS</Text>
            {emergencyContacts.map((contact) => (
              <View key={contact.id} style={crisisStyles.connectCard}>
                <View style={crisisStyles.connectAvatar}>
                  <Text style={crisisStyles.connectAvatarText}>{contact.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={crisisStyles.connectInfo}>
                  <Text style={crisisStyles.connectName}>{contact.name}</Text>
                  <Text style={crisisStyles.connectPhone}>{contact.phone}</Text>
                </View>
                <View style={crisisStyles.connectActions}>
                  <Pressable
                    style={({ pressed }) => [crisisStyles.connectCallBtn, pressed && { opacity: 0.8 }]}
                    accessibilityRole="button"
                    accessibilityLabel={`Call ${contact.name}`}
                    onPress={() => onCallContact(contact.phone)}
                    testID={`crisis-call-${contact.id}`}
                  >
                    <Phone size={22} color="#FFFFFF" />
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [crisisStyles.connectTextBtn, pressed && { opacity: 0.8 }]}
                    accessibilityRole="button"
                    accessibilityLabel={`Text ${contact.name}`}
                    onPress={() => onTextContact(contact.phone)}
                    testID={`crisis-text-${contact.id}`}
                  >
                    <Text style={crisisStyles.connectTextBtnLabel}>Text</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </>
        ) : (
          <View style={[crisisStyles.noContactsCard,crisisStyles.stepNoMargin]}>
            <Text style={crisisStyles.noContactsText}>
              Add trusted people under Support → Trusted contacts so you can reach them quickly
              during moments like this.
            </Text>
          </View>
        )}

        <Text style={[crisisStyles.connectSectionLabel, crisisStyles.stepNoMargin]}>CRISIS LINES</Text>
        <Pressable
          style={({ pressed }) => [crisisStyles.crisisLineCard, crisisStyles.crisisLinePriority, crisisStyles.stepNoMargin, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
          accessibilityLabel="Call 988 Crisis Lifeline"
          onPress={() => onCallContact('988')}
          testID="crisis-call-988"
        >
          <View style={[crisisStyles.crisisLineIcon, { backgroundColor: CRISIS_COLORS.URGENT_TINT }]}>
            <Phone size={22} color={CRISIS_COLORS.URGENT} />
          </View>
          <View style={crisisStyles.crisisLineInfo}>
            <Text style={crisisStyles.crisisLineName}>988 Crisis Lifeline</Text>
            <Text style={crisisStyles.crisisLineAvail}>24/7 · Call or Text</Text>
          </View>
          <ChevronRight size={18} color={CRISIS_COLORS.MUTED} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [crisisStyles.crisisLineCard, crisisStyles.stepNoMargin, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
          accessibilityLabel="Call SAMHSA Helpline"
          onPress={() => onCallContact('1-800-662-4357')}
          testID="crisis-call-samhsa"
        >
          <View style={[crisisStyles.crisisLineIcon, { backgroundColor: CRISIS_COLORS.ACCENT + '20' }]}>
            <Phone size={22} color={CRISIS_COLORS.ACCENT} />
          </View>
          <View style={crisisStyles.crisisLineInfo}>
            <Text style={crisisStyles.crisisLineName}>SAMHSA Helpline</Text>
            <Text style={crisisStyles.crisisLineAvail}>24/7 · 1-800-662-4357</Text>
          </View>
          <ChevronRight size={18} color={CRISIS_COLORS.MUTED} />
        </Pressable>
        </View>

      <Pressable
        style={({ pressed }) => [crisisStyles.doneButtonConnect, crisisStyles.stepNoMargin, pressed && { opacity: 0.9 }]}
        onPress={onClose}
        testID="crisis-done"
      >
        <Text style={crisisStyles.doneButtonText}>I'm feeling better</Text>
      </Pressable>
      </ScrollView>
    </View>
  );
}
