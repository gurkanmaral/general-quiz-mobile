import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { STREAK_REPAIR_DAYS, countsForStreak } from '@/shared';
import { useAccount } from '@/lib/account';
import type { KnowledgeQuestion } from '@/lib/knowledge';
import { answerAt, answersOf, type DailyHistory } from '@/lib/dailyHistory';
import { useFriendAnswers } from '@/lib/friendsToday';
import { haptics } from '@/lib/haptics';
import { useProgress } from '@/lib/progress';
import { AnswerOption, type OptionState } from '@/components/AnswerOption';
import { RevealView } from '@/components/reveal/RevealView';
import { Body, Button, Display, ErrorText, LinkButton } from '@/ui/kit';
import { Rise } from '@/ui/motion';
import { Island, ISLAND_BOX } from '@/ui/islands/Island';
import { colors, fonts, islandFor } from '@/ui/theme';
import { t } from '@/lib/translate';
import { OptionFaces, crowdLine } from './AnswerCrowd';

/** How long the marked options stay up before the reveal takes their place. */
const LINGER = 1300;
const ISLAND_SCALE = 0.86;

/** The day's questions as island chips: answered ones and the next open one can be opened. */
export function StepChips({ questions, history, viewKey, current, onStep }: { questions: readonly KnowledgeQuestion[]; history: DailyHistory; viewKey: string; /** The question on screen; none on the summary. */ current: number | null; onStep: (position: number) => void }) {
  const answered = answersOf(history, viewKey).length;
  return (
    <View style={styles.steps} accessibilityLabel={t('Today’s questions')}>
      {questions.map((item, at) => {
        const answer = answerAt(history, viewKey, at);
        const reachable = Boolean(answer) || at === answered;
        const here = at === current;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={t('Question {0}: {1}', at + 1, t(item.category))}
            accessibilityState={{ selected: here, disabled: !reachable || here }}
            disabled={!reachable || here}
            onPress={() => onStep(at)}
            style={[styles.step, answer && styles.stepAnswered, here && styles.stepCurrent]}
            testID={`step-${at + 1}`}
          >
            <View style={{ width: ISLAND_BOX.width * 0.24, height: ISLAND_BOX.height * 0.24, opacity: here || answer ? 1 : 0.6 }} pointerEvents="none">
              <Island category={islandFor(item.category)} scale={0.24} />
            </View>
            {answer && (
              <View style={[styles.stepMark, { backgroundColor: answer.correct ? colors.up : colors.down }]}>
                <Text style={styles.stepMarkText}>{answer.correct ? '✓' : '×'}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/** How far into the day this is, as a bar in parts; an answered part, or the next open one, can be opened. */
function DayProgress({ questions, history, viewKey, current, onStep }: { questions: readonly KnowledgeQuestion[]; history: DailyHistory; viewKey: string; current: number; onStep: (position: number) => void }) {
  const answered = answersOf(history, viewKey).length;
  return (
    <View style={styles.progress} accessibilityLabel={t('Today’s questions')}>
      {questions.map((item, at) => {
        const answer = answerAt(history, viewKey, at);
        const here = at === current;
        const closed = here || !(answer || at === answered);
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={t('Question {0}: {1}', at + 1, t(item.category))}
            accessibilityState={{ selected: here, disabled: closed }}
            disabled={closed}
            onPress={() => onStep(at)}
            style={styles.part}
            testID={`step-${at + 1}`}
          >
            <View style={[styles.bar, (answer || here) && styles.barOn]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** One question of a Daily on its island's colour: the question, then the answer with what Friends said and the reveal. */
export function DailyQuestionView({
  viewKey,
  question,
  questions,
  position,
  dateLabel,
  onStep,
  onAnswer,
  onTop,
}: {
  viewKey: string;
  question: KnowledgeQuestion;
  /** Every question of the day; `position` is this one's index. */
  questions: readonly KnowledgeQuestion[];
  position: number;
  dateLabel: string;
  onStep: (position: number) => void;
  /** An answer is about to be recorded. */
  onAnswer: () => void;
  /** Scrolls to the top, where the reveal starts. */
  onTop: () => void;
}) {
  const account = useAccount();
  const progress = useProgress();
  const { history, today } = progress;
  const isToday = viewKey === today;
  const size = questions.length;
  const stored = answerAt(history, viewKey, position);
  const previous = stored?.questionId === question.id ? stored : undefined;
  const [selected, setSelected] = useState<number | null>(previous?.selectedIndex ?? null);
  const submitted = Boolean(previous);
  const [saving, setSaving] = useState(false);
  const answerable = progress.ready && progress.canAnswer(viewKey);
  const friendAnswers = useFriendAnswers(viewKey, position, account.ready && submitted);
  /** False only right after answering, while the marked options are still on screen. */
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    setSelected(previous?.selectedIndex ?? null);
  }, [previous?.selectedIndex]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `onTop` is a new function on every render.
  useEffect(() => {
    if (revealed || !submitted) return;
    const timer = setTimeout(() => {
      setRevealed(true);
      onTop();
    }, LINGER);
    return () => clearTimeout(timer);
  }, [revealed, submitted]);

  const countsIfPlayedToday = countsForStreak({ dailyDate: viewKey, playedOn: today });

  const submit = async () => {
    if (selected === null || submitted || saving || !answerable) return;
    onAnswer();
    setRevealed(false);
    let outcome = progress.record({ dailyDate: viewKey, position, size, questionId: question.id, selectedIndex: selected, correctIndex: question.correctIndex });
    if (typeof outcome !== 'string') {
      setSaving(true);
      outcome = await outcome;
      setSaving(false);
    }
    if (outcome === 'saved') {
      if (selected === question.correctIndex) haptics.correct();
      else haptics.wrong();
    }
  };

  const optionState = (index: number): OptionState => {
    if (submitted && index === question.correctIndex) return 'correct';
    if (submitted && index === selected) return 'wrong';
    return selected === index ? 'selected' : 'idle';
  };
  const correct = selected === question.correctIndex;
  const showReveal = submitted && revealed;

  return (
    <View style={styles.root}>
      <View style={styles.ask}>
        {size > 1 && <DayProgress questions={questions} history={history} viewKey={viewKey} current={position} onStep={onStep} />}
        <View style={styles.meta}>
          <Text style={styles.metaText}>{t(question.category)}</Text>
          <Text style={styles.metaText}>{size > 1 ? t('Question {0} of {1}', position + 1, size) : dateLabel}</Text>
        </View>
        {!showReveal && (
          <>
            <View style={styles.island} pointerEvents="none">
              <Island category={islandFor(question.category)} scale={ISLAND_SCALE} />
            </View>
            <Rise delay={0}>
              <Display style={styles.question} accessibilityRole="header">
                {question.question}
              </Display>
            </Rise>
            <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('Answer choices')}>
              {question.options.map((option, index) => {
                const crowd = friendAnswers.filter((item) => item.selectedIndex === index);
                const mine = submitted && selected === index && account.ready;
                return (
                  <Rise key={option} delay={60}>
                    <AnswerOption
                      onIsland
                      index={index}
                      label={option}
                      state={optionState(index)}
                      picked={selected === index}
                      disabled={submitted}
                      onPress={() => setSelected(index)}
                      faces={mine || crowd.length > 0 ? <OptionFaces answers={crowd} me={mine ? { avatar: account.me?.avatar ?? null } : undefined} /> : undefined}
                    />
                  </Rise>
                );
              })}
            </View>
            {!submitted && (
              <View style={styles.submitArea}>
                {selected === null ? (
                  <View style={styles.pick}>
                    <Text style={styles.pickText}>{t('Pick an answer')}</Text>
                  </View>
                ) : (
                  <Button label={saving ? t('Saving…') : t('Reveal the answer')} icon="arrow" size="lg" busy={saving} disabled={!answerable} onPress={() => void submit()} testID="reveal" />
                )}
                {progress.error ? (
                  <View style={styles.noteRow}>
                    <ErrorText>{progress.error}</ErrorText>
                    {!progress.ready && <LinkButton label={t('Try again')} color={colors.ink} onPress={progress.reload} />}
                  </View>
                ) : (
                  <>
                    {size > 1 && position === 0 && isToday && <Text style={styles.next}>{t('Five islands, five stories. Answer all five to keep your streak.')}</Text>}
                    {progress.ready && answerable && !countsIfPlayedToday && <Text style={styles.next}>{t('This day is more than {0} days ago: it goes into your Library but won’t count for your streak.', STREAK_REPAIR_DAYS)}</Text>}
                  </>
                )}
              </View>
            )}
          </>
        )}
      </View>

      {showReveal && selected !== null && (
        <Animated.View entering={FadeIn.delay(60).duration(220)} style={styles.reveal}>
          <RevealView question={question} selected={selected} friends={friendAnswers} verdict={friendAnswers.length > 0 ? crowdLine(friendAnswers, correct, question.options) : undefined} me={account.ready ? { avatar: account.me?.avatar ?? null } : undefined} returnTo={isToday ? '/' : `/day/${viewKey}`} />
          {!account.ready && account.status !== 'loading' && (
            <View style={styles.noteRow}>
              <Body style={styles.saveStreakText}>{t('Keep your streak on every device.')}</Body>
              <LinkButton label={t('Sign in to save it')} color={colors.ink} onPress={() => account.requireSignIn('/')} />
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  ask: { gap: 14 },
  steps: { flexDirection: 'row', gap: 8 },
  step: { flex: 1, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.45)' },
  stepAnswered: { backgroundColor: 'rgba(255,255,255,0.75)' },
  stepCurrent: { backgroundColor: colors.white },
  stepMark: { position: 'absolute', top: -6, right: -4, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  stepMarkText: { fontFamily: fonts.bodyBlack, fontSize: 11, lineHeight: 13, color: colors.white },
  progress: { flexDirection: 'row', gap: 6 },
  // The bar is thin; the part around it is tall enough for a thumb.
  part: { flex: 1, height: 44, marginVertical: -18, justifyContent: 'center' },
  bar: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.6)' },
  barOn: { backgroundColor: colors.ink },
  island: { alignItems: 'center', marginVertical: 4 },
  pick: { height: 56, alignItems: 'center', justifyContent: 'center' },
  pickText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  metaText: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.ink },
  question: { fontSize: 29, lineHeight: 32, letterSpacing: -1.1 },
  options: { gap: 8 },
  submitArea: { gap: 12, marginTop: 2 },
  next: { textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 13.5, lineHeight: 19, color: colors.ink },
  noteRow: { gap: 6 },
  reveal: { gap: 14 },
  saveStreakText: { fontSize: 14 },
});
