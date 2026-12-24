import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { LocalizedText } from '@/contracts';
import { ApiProblemError } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { localize, t } from '@/lib/translate';
import { AnswerOption, type OptionState } from '@/components/AnswerOption';
import { ReportQuestion } from '@/components/ReportQuestion';
import { Block, Body, Button, Chip, Display, ErrorText } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';

type RunQuestion = { slug: string; eyebrow: LocalizedText; text: LocalizedText; options: readonly LocalizedText[]; difficulty?: 'standard' | 'expert' };
type RunReveal = { correct: boolean; correctIndex: number; answerTitle: LocalizedText; summary: LocalizedText };

/** Plays questions one by one against the server: pick, check, read the story, go on. */
export function QuestionRun<R extends RunReveal>({ title, questions, start = 0, answer, note, passed, returnTo, onNext, onDone }: {
  title: string;
  questions: readonly RunQuestion[];
  /** Index of the first unanswered question. */
  start?: number;
  answer: (index: number, selectedIndex: number) => Promise<R>;
  /** A line under the verdict. */
  note?: (reveal: R) => ReactNode;
  /** A problem that means the question is already settled: go on without its reveal. */
  passed?: string;
  returnTo: string;
  onNext: () => void;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(start);
  const [selected, setSelected] = useState<number | null>(null);
  const [reveal, setReveal] = useState<R | null>(null);
  const [saving, setSaving] = useState(false);
  // The reply may have been lost after the server stored the pick: only the same pick can be sent again.
  const [locked, setLocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const question = questions[index];
  if (!question) return null;
  const last = index === questions.length - 1;

  const next = () => {
    if (last) return onDone();
    setIndex(index + 1);
    setSelected(null);
    setReveal(null);
    setLocked(false);
    onNext();
  };
  const submit = async () => {
    if (selected === null || saving || reveal) return;
    setSaving(true);
    setFailed(false);
    try {
      const result = await answer(index, selected);
      if (result.correct) haptics.correct();
      else haptics.wrong();
      setReveal(result);
    } catch (caught) {
      if (caught instanceof ApiProblemError && passed && caught.code === passed) next();
      else {
        if (!(caught instanceof ApiProblemError)) setLocked(true);
        setFailed(true);
      }
    } finally {
      setSaving(false);
    }
  };
  const optionState = (at: number): OptionState => {
    if (reveal && at === reveal.correctIndex) return 'correct';
    if (reveal && at === selected) return 'wrong';
    return selected === at ? 'selected' : 'idle';
  };

  return (
    <Block radius={32} style={styles.card}>
      <View style={styles.meta}>
        <Chip label={title} color={colors.cream} style={styles.chip} />
        <Text style={styles.count} accessibilityLabel={t('Question {0} of {1}', index + 1, questions.length)}>
          {index + 1} / {questions.length}
        </Text>
      </View>
      <View style={styles.progress}>
        <View style={[styles.progressFill, { width: `${((index + (reveal ? 1 : 0)) / questions.length) * 100}%` }]} />
      </View>
      <Text style={styles.eyebrow}>{question.difficulty === 'expert' ? `${t('Expert')} · ${localize(question.eyebrow)}` : localize(question.eyebrow)}</Text>
      <Display style={styles.question} accessibilityRole="header">
        {localize(question.text)}
      </Display>
      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('Answer choices')}>
        {question.options.map((option, at) => (
          <AnswerOption key={`${question.slug}-${at}`} index={at} label={localize(option)} state={optionState(at)} picked={selected === at} disabled={reveal !== null || saving || locked} onPress={() => setSelected(at)} />
        ))}
      </View>
      {reveal ? (
        <Animated.View entering={FadeInDown.springify().damping(15)} style={styles.reveal}>
          <Button size="lg" icon="arrow" label={last ? t('See your result') : t('Next question')} onPress={next} testID="run-next" />
          <Block flat color={reveal.correct ? colors.correct : colors.blush} style={styles.story}>
            <Text style={styles.verdict} accessibilityLiveRegion="polite">
              {reveal.correct ? t('✓ Correct') : t('× Not quite')}
              {note && <> · {note(reveal)}</>}
            </Text>
            <Display style={styles.answerTitle}>{localize(reveal.answerTitle)}</Display>
            <Body>{localize(reveal.summary)}</Body>
            <ReportQuestion key={question.slug} questionSlug={question.slug} source="solo" returnTo={returnTo} />
          </Block>
        </Animated.View>
      ) : (
        <>
          <Button size="lg" icon="arrow" label={saving ? t('Saving…') : t('Check answer')} busy={saving} disabled={selected === null} onPress={() => void submit()} testID="run-check" />
          {failed && <ErrorText>{t("Couldn't save your answer. Check your connection and try again.")}</ErrorText>}
        </>
      )}
    </Block>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 14 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  chip: { flexShrink: 1 },
  count: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  progress: { height: 10, overflow: 'hidden', borderRadius: 5, backgroundColor: colors.panel },
  progressFill: { height: '100%', backgroundColor: colors.blue },
  eyebrow: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.muted },
  question: { fontSize: 27, lineHeight: 30, letterSpacing: -0.8 },
  options: { gap: 7 },
  reveal: { gap: 14 },
  story: { gap: 10, padding: 16 },
  verdict: { fontFamily: fonts.bodyBlack, fontSize: 15, color: colors.ink },
  answerTitle: { fontSize: 24, lineHeight: 27 },
});
