import { useFieldTabBackground } from '../../../components/FieldGuideUI';
import { MY_WHY_LABEL } from '../../../stores/useMyWhyStore';
import { FieldGuideTabHeader } from '../../../components/FieldGuideTabHeader';
import React, { type ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, PencilLine, BookOpenCheck, Compass, LifeBuoy, ShieldAlert } from 'lucide-react-native';
import { fieldGuideToolTones, type FieldGuideTool } from '../../../constants/fieldGuideToolTones';
import { WORKBOOK_SECTIONS } from '../../../constants/workbook';
import { reviewPalette as ink } from '../../../constants/reviewPalette';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenScrollView } from '../../../components/ScreenScrollView';
import { previewStyles as ui } from '../../../components/PreviewRecoveryUI';


function ToolSection({ title, description, icon, tone, onOpen, children }: {
  title: string; description: string; icon: ReactNode; tone: FieldGuideTool;
  onOpen: () => void; children?: ReactNode;
}) {
  return (
    <View testID={'fg-tool-'+title.toLowerCase().replaceAll(' ','-')} style={[ui.card, { backgroundColor: fieldGuideToolTones[tone].card, borderColor: fieldGuideToolTones[tone].border }, styles.card]}>
      <View style={styles.header}>
        <View style={styles.headingGroup}>
          {icon}
          <Text accessibilityRole="header" style={[ui.section, styles.heading, {color:'#192E46'}]}>{title}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open ${title}`} onPress={onOpen}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Text style={styles.actionText}>Open</Text>
        </Pressable>
      </View>
      <Text style={[ui.text,{color:tone==='guides'?'#14283D':'#364E65'}]}>{description}</Text>
      {children}
    </View>
  );
}

export default function ToolsScreen() {
  const router = useRouter();
  const tabBackground=useFieldTabBackground();
  const insets = useSafeAreaInsets();


  return <ScreenScrollView testID="fg-tools" style={[ui.screen,{backgroundColor:tabBackground}]} contentContainerStyle={[ui.content, { paddingTop: insets.top + 22 }]}>
    <FieldGuideTabHeader caption="JUST FOR YOU" title="Tools"/>
    <ToolSection title="Urgent help" description="Open guided support for a hard moment or find the 988 Crisis Lifeline."
      icon={<ShieldAlert size={22} color={ink.error} />} tone="urgent"
      onOpen={() => router.push('/crisis-mode')} />
    <ToolSection title="Urge Suppressor" description="Try breathing or an urge timer to get through a hard moment."
      icon={<LifeBuoy size={22} color={ink.purple} />} tone="urge"
      onOpen={() => router.push({pathname:'/recovery-guide',params:{id:'urge'}})} />
    <ToolSection title={MY_WHY_LABEL} description="Keep a private photo or statement for hard days."
      icon={<LifeBuoy size={22} color={ink.purple} />} tone="newYou" onOpen={()=>router.push('/my-why')} />
    <ToolSection title="Journal" description="What helped today? What would you do differently tomorrow?"
      icon={<PencilLine size={22} color={ink.purple} />} tone="journal"
      onOpen={() => router.push('/new-journal')} />
    <ToolSection title="Extended Workbook" description={`${WORKBOOK_SECTIONS.length} sections, each with ${WORKBOOK_SECTIONS[0].questions.length} exercises to guide your journey. Work at your own pace.`}
      icon={<BookOpenCheck size={22} color={ink.green} />} tone="workbook"
      onOpen={() => router.push('/preview-guided-exercises')} />
    <ToolSection title="The New You" description="Build new habits and routines, set goals, and celebrate your wins."
      icon={<Compass size={22} color={ink.purple} />} tone="newYou"
      onOpen={() => router.push({pathname:'/recovery-guide',params:{id:'workbook'}})} />
    <ToolSection title="Recovery Guides" description="Read about recovery by topic, from alcohol and nicotine to gaming, food and well-being."
      icon={<BookOpen size={22} color="#14283D" />} tone="guides"
      onOpen={() => router.push({pathname:'/recovery-guide',params:{id:'library'}})} />
  </ScreenScrollView>;
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', paddingTop: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headingGroup: { flex: 1, gap: 4 },
  heading: { fontSize: 28, lineHeight: 32 },
  action: { minWidth: 62, minHeight: 44, paddingHorizontal: 10, flexShrink: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: ink.purpleLine, borderRadius: 12 },
  actionText: { color: ink.purple, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  entries: { gap: 8 },
});
