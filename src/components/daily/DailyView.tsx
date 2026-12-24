import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { STREAK_REPAIR_DAYS, countsForStreak } from '@/shared';
import { useAccount } from '@/lib/account';
import type { KnowledgeQuestion } from '@/lib/knowledge';
import { answerAt, answersOf, isComplete, type DailyHistory } from '@/lib/dailyHistory';
import { useFriendAnswers } from '@/lib/friendsToday';
import { haptics } from '@/lib/haptics';
import { useProgress } from '@/lib/progress';
import { AnswerOption, type OptionState } from '@/components/AnswerOption';
import { ReportQuestion } from '@/components/ReportQuestion';
import { Block, Body, Button, Display, ErrorText, Icon, Kicker, Label, LinkButton, PressBlock } from '@/ui/kit';
import { Rise } from '@/ui/motion';
import { Island, ISLAND_BOX } from '@/ui/islands/Island';
import { colors, fonts, islandFor, shadows } from '@/ui/theme';
import { t } from '@/lib/translate';
import { OptionFaces, Tease, crowdLine } from './AnswerCrowd';

const youtubeSearchUrl = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
const open = (url: string) => void WebBrowser.openBrowserAsync(url);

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

/** One question of a Daily on its island's colour: the question, the answer with what Friends said, then the story. */
export function DailyQuestionView({
  viewKey,
  question,
  questions,
  position,
  dateLabel,
  onStep,
  onAnswer,
  onDone,
  onScrollTo,
  onShare,
  shareFailed,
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
  /** Opens the finished day. */
  onDone: () => void;
  onScrollTo: (y: number) => void;
  onShare: () => void;
  shareFailed: boolean;
}) {
  const account = useAccount();
  const progress = useProgress();
  const { history, today } = progress;
  const isToday = viewKey === today;
  const size = questions.length;
  const stored = answerAt(history, viewKey, position);
  const dayDone = isComplete(history, viewKey);
  const unanswered = questions.map((_, at) => at).filter((at) => !answerAt(history, viewKey, at));
  const nextOpen = unanswered.find((at) => at > position) ?? unanswered[0] ?? position;
  const previous = stored?.questionId === question.id ? stored : undefined;
  const [selected, setSelected] = useState<number | null>(previous?.selectedIndex ?? null);
  const submitted = Boolean(previous);
  const [saving, setSaving] = useState(false);
  const answerable = progress.ready && progress.canAnswer(viewKey);
  const friendAnswers = useFriendAnswers(viewKey, position, account.ready && submitted);
  const resultY = useRef(0);
  const storyY = useRef(0);
  const island = islandFor(question.category);

  useEffect(() => {
    setSelected(previous?.selectedIndex ?? null);
  }, [previous?.selectedIndex]);

  const countsIfPlayedToday = countsForStreak({ dailyDate: viewKey, playedOn: today });

  const submit = async () => {
    if (selected === null || submitted || saving || !answerable) return;
    onAnswer();
    let outcome = progress.record({ dailyDate: viewKey, position, size, questionId: question.id, selectedIndex: selected, correctIndex: question.correctIndex });
    if (typeof outcome !== 'string') {
      setSaving(true);
      outcome = await outcome;
      setSaving(false);
    }
    if (outcome === 'saved') {
      if (selected === question.correctIndex) haptics.correct();
      else haptics.wrong();
      // The options with everyone's faces stay in view above the answer.
      setTimeout(() => onScrollTo(resultY.current - 250), 450);
    }
  };

  const optionState = (index: number): OptionState => {
    if (submitted && index === question.correctIndex) return 'correct';
    if (submitted && index === selected) return 'wrong';
    return selected === index ? 'selected' : 'idle';
  };
  const correct = selected === question.correctIndex;
  const channelUrl = question.video ? youtubeSearchUrl(`${question.video.creator} YouTube channel`) : undefined;

  return (
    <View style={styles.root}>
      <View style={styles.ask}>
        {size > 1 && <StepChips questions={questions} history={history} viewKey={viewKey} current={position} onStep={onStep} />}
        <View style={styles.meta}>
          <View style={styles.category}>
            <Text style={styles.categoryText}>{t(question.category)}</Text>
          </View>
          <Text style={styles.metaText}>{size > 1 ? t('Question {0} of {1}', position + 1, size) : dateLabel}</Text>
        </View>
        <Rise delay={60}>
          <Display style={styles.question} accessibilityRole="header">
            {question.question}
          </Display>
        </Rise>
        <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('Answer choices')}>
          {question.options.map((option, index) => {
            const crowd = friendAnswers.filter((item) => item.selectedIndex === index);
            const mine = submitted && selected === index && account.ready;
            return (
              <Rise key={option} delay={110 + index * 45}>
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
            <Button label={saving ? t('Saving…') : t('Reveal the answer')} icon="arrow" size="lg" busy={saving} disabled={selected === null || !answerable} onPress={() => void submit()} testID="reveal" />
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
      </View>

      {submitted && (
        <Animated.View
          entering={FadeInDown.springify().damping(16)}
          style={styles.result}
          onLayout={(event: LayoutChangeEvent) => {
            resultY.current = event.nativeEvent.layout.y;
          }}
        >
          <View style={[styles.art, { backgroundColor: colors.paper }]}>
            <Island category={island} scale={1.05} detail flag={correct} />
          </View>
          <View style={styles.resultText}>
            <Text style={[styles.verdict, { color: correct ? colors.up : colors.down }]} accessibilityLiveRegion="polite">
              {correct ? t('You got it.') : t('Not this time—but now you know.')}
            </Text>
            {friendAnswers.length > 0 && <Display style={styles.crowd}>{crowdLine(friendAnswers, correct, question.options)}</Display>}
            <Body style={styles.summary}>{question.summary}</Body>
            {size > 1 ? (
              <Button size="lg" icon="arrow" label={dayDone ? t('See your day') : t('On to the {0} island', t(questions[nextOpen]?.category ?? ''))} onPress={() => (dayDone ? onDone() : onStep(nextOpen))} testID="next" />
            ) : (
              <Button size="lg" icon="share" label={shareFailed ? t('Share failed') : t('Share as text')} onPress={onShare} />
            )}
            <View style={styles.resultActions}>
              {correct && <Tease answers={friendAnswers} options={question.options} question={question.question} />}
              <Button label={t('Read the story')} tone="sky" icon="down" onPress={() => onScrollTo(storyY.current)} />
            </View>
            {!account.ready && account.status !== 'loading' && (
              <View style={styles.noteRow}>
                <Body style={styles.saveStreakText}>{t('Keep your streak on every device.')}</Body>
                <LinkButton label={t('Sign in to save it')} onPress={() => account.requireSignIn('/')} />
              </View>
            )}
          </View>
        </Animated.View>
      )}

      {submitted && (
        <Animated.View
          entering={FadeIn.duration(500)}
          style={styles.story}
          onLayout={(event: LayoutChangeEvent) => {
            storyY.current = event.nativeEvent.layout.y;
          }}
        >
          <View style={styles.storyHead}>
            <Kicker color={colors.cream}>{t('The story behind the answer')}</Kicker>
            <Display style={styles.answerTitle}>{question.answerTitle}</Display>
            <ReportQuestion key={question.id} questionSlug={question.id} source="daily" returnTo={isToday ? '/' : `/day/${viewKey}`} />
          </View>

          <View style={styles.facts}>
            {question.facts.map((fact, index) => (
              <Animated.View key={fact.label} entering={FadeInDown.delay(150 + index * 110).springify().damping(15)}>
                <Block flat color={[colors.cream, colors.violet, colors.mint][index % 3]} style={styles.fact}>
                  <Label language={question.language}>{fact.label}</Label>
                  <Display style={styles.factValue}>{fact.value}</Display>
                  <Body style={styles.factDetail}>{fact.detail}</Body>
                </Block>
              </Animated.View>
            ))}
          </View>

          <View style={styles.exploreHead}>
            <Kicker color={colors.sky}>{t('Keep exploring')}</Kicker>
            <Display style={styles.exploreTitle}>{t('Choose your next rabbit hole.')}</Display>
            <Body>{t('Watch an explainer, meet a trusted creator, or go straight to the source.')}</Body>
          </View>
          <View style={styles.more}>
            {question.video && (
              <PressBlock flat radius={24} color={colors.coral} onPress={() => open(question.video!.url)} accessibilityRole="link" style={styles.watch}>
                <View style={styles.watchIcon}>
                  <Icon name="play" size={22} color={colors.white} />
                </View>
                <View style={styles.watchBody}>
                  <Label style={styles.watchSmall}>{t('Featured explainer · {0}', question.video.creator)}</Label>
                  <Display style={styles.watchTitle}>{question.video.title}</Display>
                  <Text style={styles.watchCta}>{t('Open on YouTube →')}</Text>
                </View>
              </PressBlock>
            )}
            {question.video && channelUrl && <Resource small={t('Creator to follow')} title={question.video.creator} cta={t('Explore the channel')} color={colors.cream} onPress={() => open(channelUrl)} />}
            <Resource small={t('Primary reading')} title={question.sourceLabel} cta={t('Read the source')} color={colors.panel} onPress={() => open(question.sourceUrl)} />
            <Resource small={t('More perspectives')} title={t('Explore this topic')} cta={t('Search YouTube')} color={colors.sky} onPress={() => open(youtubeSearchUrl(`${question.answerTitle} explained ${question.category}`))} />
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function Resource({ small, title, cta, color, onPress }: { small: string; title: string; cta: string; color: string; onPress: () => void }) {
  return (
    <PressBlock flat radius={24} color={color} onPress={onPress} accessibilityRole="link" style={styles.resource}>
      <Label style={styles.watchSmall}>{small}</Label>
      <Display style={styles.resourceTitle}>{title}</Display>
      <Text style={styles.resourceCta}>{cta} →</Text>
    </PressBlock>
  );
}

const styles = StyleSheet.create({
  root: { gap: 22 },
  ask: { gap: 14 },
  steps: { flexDirection: 'row', gap: 8 },
  step: { flex: 1, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.45)' },
  stepAnswered: { backgroundColor: 'rgba(255,255,255,0.75)' },
  stepCurrent: { backgroundColor: colors.white },
  stepMark: { position: 'absolute', top: -6, right: -4, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  stepMarkText: { fontFamily: fonts.bodyBlack, fontSize: 11, lineHeight: 13, color: colors.white },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  category: { paddingHorizontal: 13, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.white },
  categoryText: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.ink },
  metaText: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.ink },
  question: { fontSize: 29, lineHeight: 32, letterSpacing: -1.1 },
  options: { gap: 8 },
  submitArea: { gap: 12, marginTop: 2 },
  next: { textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 13.5, lineHeight: 19, color: colors.ink },
  noteRow: { gap: 6 },
  result: { borderRadius: 32, backgroundColor: colors.white, ...shadows.md },
  art: { alignItems: 'center', paddingTop: 6, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  resultText: { gap: 13, padding: 20 },
  verdict: { fontFamily: fonts.bodyHeavy, fontSize: 15 },
  crowd: { fontSize: 25, lineHeight: 28, letterSpacing: -0.9 },
  summary: { fontSize: 16, lineHeight: 24 },
  resultActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  saveStreakText: { fontSize: 14 },
  story: { gap: 22, padding: 20, borderRadius: 32, backgroundColor: colors.white },
  storyHead: { gap: 12, alignItems: 'flex-start' },
  answerTitle: { fontSize: 36, lineHeight: 39, letterSpacing: -1.4 },
  facts: { gap: 12 },
  fact: { gap: 6, padding: 18 },
  factValue: { fontSize: 32, lineHeight: 36, letterSpacing: -1.2 },
  factDetail: { fontSize: 14, lineHeight: 20 },
  exploreHead: { gap: 10, alignItems: 'flex-start' },
  exploreTitle: { fontSize: 30, lineHeight: 33, letterSpacing: -1.2 },
  more: { gap: 12 },
  watch: { flexDirection: 'row', gap: 14, padding: 18, alignItems: 'center' },
  watchIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  watchBody: { flex: 1, gap: 4 },
  watchSmall: { fontSize: 10 },
  watchTitle: { fontSize: 21, lineHeight: 24, letterSpacing: -0.7 },
  watchCta: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.ink },
  resource: { gap: 6, padding: 18 },
  resourceTitle: { fontSize: 20, lineHeight: 23, letterSpacing: -0.6 },
  resourceCta: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.blue },
});
