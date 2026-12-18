import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowRight, Eye } from 'lucide-react-native';
import { CrisisBackdrop } from './CrisisBackdrop';
import { crisisStyles, CRISIS_COLORS } from './styles';

export function CrisisFocusStep({companion,onContinue}:{companion?:React.ReactNode;onContinue:()=>void}) {
  return <View style={crisisStyles.crisisStepSingleScrollOuter}>
    <ScrollView style={{flex:1,width:'100%'}} contentContainerStyle={crisisStyles.crisisStepFullScrollContent} bounces={false}>
      <Text accessibilityRole="header" style={[crisisStyles.stepLabel,crisisStyles.stepNoMargin]}>Focus</Text>
      {companion}
      <View testID="crisis-focus-instructions" style={[crisisStyles.featurePanel,crisisStyles.groundingPanel,{paddingHorizontal:20,gap:36}]}>
        <CrisisBackdrop tone="teal"/>
        <View style={[crisisStyles.resetIconBadge,crisisStyles.stepNoMargin]}><Eye size={27} color={CRISIS_COLORS.TEAL}/></View>
        <Text style={crisisStyles.crisisResetPromptCompact}>Take the next minute to view everything, or just one thing, around you in detail. Notice their size, shape, colors, and placement</Text>
      </View>
      <Pressable accessibilityRole="button" testID="crisis-continue-focus" onPress={onContinue}
        style={({pressed})=>[crisisStyles.crisisBigButtonCompact,pressed&&crisisStyles.bigButtonPressed]}>
        <Text style={crisisStyles.bigButtonText}>Continue</Text><ArrowRight size={22} color="#FFFFFF"/>
      </Pressable>
    </ScrollView>
  </View>;
}
