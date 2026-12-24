import { router, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { MIXED_QUIZ_SLUG, type DuelSummary, type Friend, type QuizSummary } from '@/contracts';
import { createDuel, fetchDuels, fetchQuizzes } from '@/lib/api';
import { duelError, isMyTurn, opponentName } from '@/lib/duels';
import { localize, t } from '@/lib/translate';
import { Avatar, Body, Button, Display, ErrorText, Icon, PressBlock } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';

/** A sheet to pick the quiz for a Duel with one Friend, or (without one) for whoever opens its link. */
export function DuelPicker({ friend, visible, onClose }: { friend?: Friend; visible: boolean; onClose: () => void }) {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = () =>
    fetchQuizzes().then(
      (body) => setQuizzes(body.quizzes),
      () => {},
    );
  const start = async (quizSlug: string) => {
    setBusy(true);
    setError(null);
    try {
      const { id } = await createDuel(friend ? { friendId: friend.id, quizSlug } : { link: true, quizSlug });
      onClose();
      router.push(`/duel/${id}` as Href);
    } catch (caught) {
      setError(duelError(caught));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose} onShow={() => void load()}>
      <View style={styles.sheet}>
        <View style={styles.sheetHead}>
          <Display style={styles.sheetTitle}>{friend ? t('Duel with {0}', friend.username) : t('Duel by link')}</Display>
          <PressBlock radius={18} onPress={onClose} accessibilityLabel={t('Close')} style={styles.sheetClose}>
            <Icon name="close" size={18} />
          </PressBlock>
        </View>
        <ScrollView contentContainerStyle={styles.sheetList}>
          <Body>{friend ? t('Pick a quiz') : t('Play first, then send the link anywhere. The first one to open it gets the same questions.')}</Body>
          {error && <ErrorText>{error}</ErrorText>}
          <PressBlock color={colors.cream} disabled={busy} onPress={() => void start(MIXED_QUIZ_SLUG)} style={styles.quiz} testID="duel-mixed">
            <Text style={styles.quizText}>{t('Mixed topics')}</Text>
            <Icon name="arrow" />
          </PressBlock>
          {quizzes.map((quiz) => (
            <PressBlock key={quiz.slug} disabled={busy} onPress={() => void start(quiz.slug)} style={styles.quiz}>
              <Text style={styles.quizText}>{localize(quiz.title)}</Text>
              <Icon name="arrow" />
            </PressBlock>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

function statusOf(duel: DuelSummary): { text: string; color: string; onDark?: boolean } {
  if (duel.outcome) {
    const score = `${duel.mine.score ?? 0}–${duel.theirs.score ?? 0}`;
    if (duel.outcome === 'won') return { text: t('You won {0}', score), color: colors.correct };
    return duel.outcome === 'lost' ? { text: t('You lost {0}', score), color: colors.blush } : { text: t('Draw {0}', score), color: colors.cream };
  }
  if (duel.mine.answered >= duel.total) return { text: duel.opponent ? t('Waiting for {0}', duel.opponent.username) : t('Send the link'), color: colors.panel };
  return { text: duel.mine.answered > 0 ? t('Keep playing') : t('Play'), color: colors.ink, onDark: true };
}

/** The player's Duels: the ones waiting for them first, then newest first. */
export function DuelList() {
  const [duels, setDuels] = useState<DuelSummary[]>([]);
  const [picking, setPicking] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      fetchDuels().then(
        (body) => live && setDuels(body.duels),
        () => {},
      );
      return () => {
        live = false;
      };
    }, []),
  );
  const ordered = [...duels.filter(isMyTurn), ...duels.filter((duel) => !isMyTurn(duel))];
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Display style={styles.title}>{t('Duels')}</Display>
        <Button size="sm" tone="white" label={t('⚔️ Duel by link')} onPress={() => setPicking(true)} testID="duel-by-link" />
      </View>
      {ordered.length === 0 && <Body>{t('Play first, then send the link anywhere. The first one to open it gets the same questions.')}</Body>}
      {ordered.map((duel) => {
        const status = statusOf(duel);
        const mine = isMyTurn(duel);
        return (
          <PressBlock key={duel.id} radius={mine ? 30 : 24} color={mine ? colors.yellow : colors.white} onPress={() => router.push(`/duel/${duel.id}` as Href)} accessibilityRole="link" style={[styles.row, mine && styles.rowMine]}>
            <Avatar id={duel.opponent?.avatar ?? null} size={mine ? 50 : 38} />
            <View style={styles.rowText}>
              <Text style={styles.rowName} numberOfLines={2}>
                {mine && duel.opponent ? t('{0} is waiting for you', duel.opponent.username) : opponentName(duel)}
              </Text>
              <Text style={styles.rowSub} numberOfLines={1}>
                {localize(duel.quiz.title)}
              </Text>
            </View>
            <View style={[styles.status, { backgroundColor: status.color }]}>
              <Text style={[styles.statusText, status.onDark && { color: colors.white }]}>{status.text}</Text>
            </View>
          </PressBlock>
        );
      })}
      <DuelPicker visible={picking} onClose={() => setPicking(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 26, letterSpacing: -0.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowMine: { padding: 15 },
  rowText: { flex: 1, gap: 2 },
  rowName: { fontFamily: fonts.display, fontSize: 16, lineHeight: 19, letterSpacing: -0.3, color: colors.ink },
  rowSub: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: '#3f4d58' },
  status: { maxWidth: 130, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 18 },
  statusText: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.ink },
  sheet: { flex: 1, paddingTop: 18, backgroundColor: colors.paper },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 18, paddingBottom: 12 },
  sheetTitle: { flex: 1, fontSize: 28, lineHeight: 32, letterSpacing: -0.9 },
  sheetClose: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  sheetList: { gap: 9, paddingHorizontal: 18, paddingBottom: 40 },
  quiz: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 16 },
  quizText: { flex: 1, fontFamily: fonts.bodyHeavy, fontSize: 16, color: colors.ink },
});
