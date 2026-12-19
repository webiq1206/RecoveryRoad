import { ToolPageHeading } from './FieldGuideUI';
import { fieldGuideToolTones } from '../constants/fieldGuideToolTones';
import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { ScreenFlatList } from './ScreenFlatList';
import { ScreenScrollView } from './ScreenScrollView';
import { useRouter } from 'expo-router';
import { Plus, BookOpen, Trash2, Lock, CheckCircle, ChevronRight, Crown } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Alert } from 'react-native';
import Colors from '../constants/colors';
import { useJournal } from '../core/domains/useJournal';
import { formatRecoveryDate } from '../utils/recoveryDateFormat';
import { useUser } from '../core/domains/useUser';
import { useHydrateWorkbookStore, useWorkbookStore } from '../features/workbook/state/useWorkbookStore';
import { useSubscription } from '../providers/SubscriptionProvider';
import { useOpenPremiumPaywall } from '../hooks/useOpenPremiumPaywall';
import { MOOD_EMOJIS } from '../constants/milestones';
import { WORKBOOK_SECTIONS } from '../constants/workbook';
import { canOpenWorkbookExercise } from '../constants/workbookAccess';
import { JournalEntry } from '../types';

export function JournalEntriesScreen() {
  const router = useRouter();
  const { profile } = useUser();
  const { journal, deleteJournalEntry } = useJournal();

  const handleNewEntry = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/new-journal' as any);
  }, []);

  const handleDelete = useCallback((id: string) => {
    Alert.alert('Delete Entry', 'Are you sure you want to delete this journal entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          deleteJournalEntry(id);
        },
      },
    ]);
  }, [deleteJournalEntry]);

  const handleViewEntry = useCallback((entry: JournalEntry) => {
    router.push({ pathname: '/journal-detail' as any, params: { id: entry.id } });
  }, []);

  const renderJournalItem = useCallback(({ item }: { item: JournalEntry }) => {
    const date = new Date(item.date);
    const formattedDate = formatRecoveryDate(item.date, profile.dateFormat);
    const formattedTime = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    return (
      <Pressable
        style={({ pressed }) => [styles.entryCard, pressed && styles.entryPressed]}
        onPress={() => handleViewEntry(item)}
        testID={`journal-entry-${item.id}`}
      >
        <View style={styles.entryHeader}>
          <View style={styles.entryMeta}>
            <Text style={styles.entryMood}>{MOOD_EMOJIS[(item.mood || 3) - 1]}</Text>
            <View>
              <Text style={styles.entryDate}>{formattedDate}</Text>
              <Text style={styles.entryTime}>{formattedTime}</Text>
            </View>
          </View>
          <Pressable
            onPress={() => handleDelete(item.id)}
            hitSlop={12}
            style={styles.deleteBtn}
          >
            <Trash2 size={16} color={Colors.textMuted} />
          </Pressable>
        </View>
        <Text style={styles.entryTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.entryContent} numberOfLines={2}>{item.content}</Text>
      </Pressable>
    );
  }, [handleViewEntry, handleDelete, profile.dateFormat]);

  const renderJournalEmpty = useCallback(() => (
    <View style={styles.emptyContainer}>
      <BookOpen size={48} color={Colors.textMuted} />
      <Text style={styles.emptyTitle}>No Journal Entries</Text>
      <Text style={styles.emptyText}>
        Start documenting your recovery journey. Writing helps process emotions and track your growth.
      </Text>
    </View>
  ), []);

  return (
    <View style={styles.journalContainer}>
      <ScreenFlatList
        data={journal}
        renderItem={renderJournalItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderJournalEmpty}
      />
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={handleNewEntry}
        accessibilityRole="button"
        accessibilityLabel="Write a journal entry"
        testID="new-journal-entry"
      >
        <Plus size={26} color={Colors.white} />
      </Pressable>
    </View>
  );
}

export function ExtendedWorkbookScreen() {
  const router = useRouter();
  useHydrateWorkbookStore();
  const workbookAnswers = useWorkbookStore.use.workbookAnswers();
  const { hasFeature } = useSubscription();
  const { openPremiumPaywall } = useOpenPremiumPaywall();

  const hasPremium = hasFeature('deep_exercises');

  const showPremium = useCallback(() => {
    if (Platform.OS === 'web') router.push({ pathname: '/settings-action', params: { action: 'upgrade' } });
    else void openPremiumPaywall();
  }, [openPremiumPaywall, router]);

  const handleSectionPress = useCallback((sectionId: string, index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!canOpenWorkbookExercise(index, hasPremium) && !workbookAnswers.some(a=>a.sectionId===sectionId)) { showPremium(); return; }
    router.push({ pathname: '/workbook-section', params: { id: sectionId } });
  }, [hasPremium, router, showPremium, workbookAnswers]);

  const sectionsForProgress = WORKBOOK_SECTIONS.filter((_, index) => canOpenWorkbookExercise(index, hasPremium));
  let workbookTotalQuestions = 0;
  let workbookAnsweredQuestions = 0;
  sectionsForProgress.forEach((section) => {
    const n = section.questions.length;
    workbookTotalQuestions += n;
    const done = workbookAnswers.filter((a) => a.sectionId === section.id).length;
    workbookAnsweredQuestions += Math.min(n, done);
  });
  const totalWorkbookProgress =
    workbookTotalQuestions > 0 ? workbookAnsweredQuestions / workbookTotalQuestions : 0;

  return (
    <ScreenScrollView testID="fg-extended-workbook" style={[styles.workbookContainer,{backgroundColor:fieldGuideToolTones.workbook.page}]} contentContainerStyle={styles.workbookContent} showsVerticalScrollIndicator={false}>
      <ToolPageHeading tone="workbook" title="Extended Workbook" subtitle="Work through short exercises at your own pace."/>
      {!hasPremium && (
        <Pressable
          style={({ pressed }) => [styles.upgradeBanner, pressed && { opacity: 0.85 }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            showPremium();
          }}
          testID="exercises-upgrade-banner"
        >
          <View style={styles.upgradeBannerIcon}>
            <Crown size={22} color="#D4A574" />
          </View>
          <View style={styles.upgradeBannerText}>
            <Text style={styles.upgradeBannerTitle}>Recovery Exercises</Text>
            <Text style={styles.upgradeBannerDesc}>
              {`The first section is free. Premium unlocks the other ${WORKBOOK_SECTIONS.length - 1}.`}
            </Text>
          </View>
          <ChevronRight size={18} color="#D4A574" />
        </Pressable>
      )}

      <View style={styles.workbookHeader}>
        <Text accessibilityRole="header" style={styles.workbookTitle}>Extended Workbook</Text>
        <Text style={styles.workbookSubtitle}>
          {hasPremium
            ? `${WORKBOOK_SECTIONS.length} sections, each with ${WORKBOOK_SECTIONS[0].questions.length} exercises to guide your journey`
            : `1 of ${WORKBOOK_SECTIONS.length} sections included`}
        </Text>
        <View style={styles.overallProgressRow}>
          <View style={styles.overallProgressBg}>
            <View style={[styles.overallProgressFill, { width: `${totalWorkbookProgress * 100}%` }]} />
          </View>
          <Text style={styles.overallProgressText}>{Math.round(totalWorkbookProgress * 100)}%</Text>
        </View>
      </View>

      {WORKBOOK_SECTIONS.map((section, index) => {
        const isLocked = !canOpenWorkbookExercise(index, hasPremium) && !workbookAnswers.some(a=>a.sectionId===section.id);
        const nQuestions = section.questions.length;
        const answeredCount =
          isLocked
            ? 0
            : Math.min(
                nQuestions,
                workbookAnswers.filter((a) => a.sectionId === section.id).length
              );
        const progress = nQuestions > 0 ? answeredCount / nQuestions : 0;

        return (
          <Pressable
            key={section.id}
            style={({ pressed }) => [styles.sectionCard, pressed && styles.entryPressed, isLocked && styles.sectionLocked]}
            accessibilityRole="button"
            accessibilityLabel={section.title + (isLocked ? ", Premium" : "")}
            onPress={() => handleSectionPress(section.id, index)}
            testID={`workbook-section-${section.id}`}
          >
            <View style={styles.sectionLeft}>
              <View style={[styles.sectionNumber, !isLocked ? styles.sectionNumberUnlocked : styles.sectionNumberLocked]}>
                {!isLocked ? (
                  progress >= 1 ? (
                    <CheckCircle size={16} color={Colors.white} />
                  ) : (
                    <Text style={styles.sectionNumberText}>{index + 1}</Text>
                  )
                ) : (
                  <Lock size={14} color={Colors.textMuted} />
                )}
              </View>
            </View>
            <View style={styles.sectionRight}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, isLocked && styles.sectionTitleLocked]} numberOfLines={1}>
                  {section.title}
                </Text>
                {isLocked ? (
                  <Crown size={14} color="#D4A574" />
                ) : (
                  <ChevronRight size={16} color={!isLocked ? Colors.textSecondary : Colors.textMuted} />
                )}
              </View>
              <Text style={[styles.sectionDescription, isLocked && styles.sectionDescLocked]} numberOfLines={1}>
                {section.description}
              </Text>
              {!isLocked ? (
                <View style={styles.sectionProgressRow}>
                  <View style={styles.sectionProgressBg}>
                    <View style={[styles.sectionProgressFill, { width: `${progress * 100}%` }]} />
                  </View>
                  <Text style={styles.sectionProgressText}>{answeredCount}/{section.questions.length}</Text>
                </View>
              ) : (
                <Text style={styles.sectionPremiumText}>Premium</Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  journalContainer: {
    backgroundColor: Colors.background,
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },
  entryCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  entryPressed: {
    opacity: 0.85,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  entryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  entryMood: {
    fontSize: 22,
  },
  entryDate: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  entryTime: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  deleteBtn: {
    padding: 6,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 6,
  },
  entryContent: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
  workbookContainer: {
    backgroundColor: Colors.background,
    flex: 1,
  },
  workbookContent: {
    padding: 20,
    paddingBottom: 40,
  },
  workbookHeader: {
    marginBottom: 24,
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 18,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  workbookTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  workbookSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  overallProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  overallProgressBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  overallProgressFill: {
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  overallProgressText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.primary,
    minWidth: 40,
    textAlign: 'right',
  },
  sectionCard: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 0.5,
    borderColor: Colors.border,
    gap: 12,
    alignItems: 'center',
  },
  sectionLocked: {
    opacity: 0.55,
  },
  sectionLeft: {
    alignItems: 'center',
  },
  sectionNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionNumberUnlocked: {
    backgroundColor: Colors.primary,
  },
  sectionNumberLocked: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionNumberText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  sectionRight: {
    flex: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    flex: 1,
  },
  sectionTitleLocked: {
    color: Colors.textMuted,
  },
  sectionDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  sectionDescLocked: {
    color: Colors.textMuted,
  },
  sectionProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionProgressBg: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.surface,
    borderRadius: 2,
    overflow: 'hidden',
  },
  sectionProgressFill: {
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  sectionProgressText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500' as const,
    minWidth: 32,
    textAlign: 'right',
  },
  sectionUnlockText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500' as const,
  },
  upgradeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212,165,116,0.08)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,165,116,0.2)',
    gap: 12,
  },
  upgradeBannerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(212,165,116,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeBannerText: {
    flex: 1,
  },
  upgradeBannerTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#D4A574',
    marginBottom: 2,
  },
  upgradeBannerDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  sectionPremiumText: {
    fontSize: 11,
    color: '#D4A574',
    fontWeight: '600' as const,
  },
});
