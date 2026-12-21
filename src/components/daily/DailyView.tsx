import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { STREAK_REPAIR_DAYS, countsForStreak } from '@/shared';
import { useAccount } from '@/lib/account';
import { useDailyQuestion } from '@/lib/dailyContent';
import type { KnowledgeQuestion } from '@/lib/knowledge';
import type { DailyHistory } from '@/lib/dailyHistory';
import { haptics } from '@/lib/haptics';
import { useProgress } from '@/lib/progress';
import { buildShareText, shareText, webHome } from '@/lib/share';
import { AnswerOption, type OptionState } from '@/components/AnswerOption';
import { ReportQuestion } from '@/components/ReportQuestion';
import { Block, Body, Button, CategoryChip, Display, ErrorText, Icon, Kicker, Label, LinkButton, PressBlock, Skeleton } from '@/ui/kit';
import { Rise } from '@/ui/motion';
import { colors, fonts } from '@/ui/theme';
import { LOCALE, t } from '@/lib/translate';

export function issueNumber(history: DailyHistory, key: string): number {
  return Object.keys(history.plays).filter((answered) => answered < key).length + 1;
}

const youtubeSearchUrl = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
const open = (url: string) => void WebBrowser.openBrowserAsync(url);

/**
 * One Daily (Today, or a Library day): the cast, the question, the answer, then the story behind it.
 * Same behaviour as the web's Daily page (FR-1–FR-3, FR-6–FR-10).
 */
export function DailyView({ viewKey, onScrollTo, onCategory }: { viewKey: string; onScrollTo?: (y: number) => void; /** Tells the map which island this day lands on. */ onCategory?: (category: string) => void }) {
  const { history } = useProgress();
  const daily = useDailyQuestion(viewKey, history.plays[viewKey]?.questionId);
  if (daily.status === 'ready') return <LoadedDaily key={daily.question.id} viewKey={viewKey} question={daily.question} onScrollTo={onScrollTo} onCategory={onCategory} />;
  return (
    <View style={styles.pending}>
      {daily.status === 'loading' ? (
        <Skeleton count={1} height={300} label={t("Loading today's question")} />
      ) : (
        <>
          <Display style={styles.pendingTitle}>{daily.notScheduled ? t('No question yet') : t("Couldn't load the question")}</Display>
          <Body>{daily.notScheduled ? t('Nothing is scheduled for this day yet. Check back soon.') : t('Check your connection and try again.')}</Body>
          {!daily.notScheduled && <Button label={t('Try again')} onPress={daily.retry} />}
        </>
      )}
    </View>
  );
}

/** The sheet's content arrives after the sheet itself, one piece after another. */
const riseDelay = (step: number) => 900 + step * 80;

/** The Daily once its question has arrived from the backend. */
function LoadedDaily({ viewKey, question, onScrollTo, onCategory }: { viewKey: string; question: KnowledgeQuestion; onScrollTo?: (y: number) => void; onCategory?: (category: string) => void }) {
  const account = useAccount();
  const progress = useProgress();
  const { history, today } = progress;
  const isToday = viewKey === today;
  const stored = history.plays[viewKey];
  const previous = stored?.questionId === question.id ? stored : undefined;
  const [selected, setSelected] = useState<number | null>(previous?.selectedIndex ?? null);
  const submitted = Boolean(previous);
  const [saving, setSaving] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);
  const answerable = progress.ready && progress.canAnswer(viewKey);
  const storyY = useRef(0);

  useEffect(() => {
    setSelected(previous?.selectedIndex ?? null);
  }, [viewKey, question.id, previous?.selectedIndex]);

  useEffect(() => {
    onCategory?.(question.category);
  }, [onCategory, question.category]);

  const countsIfPlayedToday = countsForStreak({ dailyDate: viewKey, playedOn: today });
  const issue = issueNumber(history, viewKey);
  const date = new Date(`${viewKey}T12:00:00`);
  const shortDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', month: 'short', day: 'numeric' }).format(date);

  const submit = async () => {
    if (selected === null || submitted || saving || !answerable) return;
    let outcome = progress.record(viewKey, question.id, selected, question.correctIndex);
    if (typeof outcome !== 'string') {
      setSaving(true);
      outcome = await outcome;
      setSaving(false);
    }
    if (outcome === 'saved') {
      if (selected === question.correctIndex) haptics.correct();
      else haptics.wrong();
      setTimeout(() => onScrollTo?.(storyY.current), 450);
    }
  };

  const share = async () => {
    const play = history.plays[viewKey];
    if (!play) return;
    const ok = await shareText(buildShareText({ issue, correct: play.correct, streak: progress.streak.current, url: webHome }));
    setShareFailed(!ok);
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
      <View style={styles.panel}>
        <Rise delay={riseDelay(0)} style={styles.meta}>
          <CategoryChip category={question.category} />
          <Text style={styles.metaDate}>{isToday ? t('Daily question') : shortDate}</Text>
        </Rise>
        <Rise delay={riseDelay(1)} style={styles.ask}>
          <Text style={styles.eyebrow}>{question.eyebrow}</Text>
          <Display style={styles.question} accessibilityRole="header">
            {question.question}
          </Display>
        </Rise>
        <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('Answer choices')}>
          {question.options.map((option, index) => (
            <Rise key={option} delay={riseDelay(2 + index)}>
              <AnswerOption index={index} label={option} state={optionState(index)} picked={selected === index} disabled={submitted} onPress={() => setSelected(index)} />
            </Rise>
          ))}
        </View>
        <Rise delay={riseDelay(6)}>
          {!submitted ? (
            <View style={styles.submitArea}>
              <Button label={saving ? t('Saving…') : t('Reveal the answer')} icon="arrow" size="lg" busy={saving} disabled={selected === null || !answerable} onPress={() => void submit()} />
              {!progress.error && <Text style={styles.next}>{t('Next: the story behind the answer')}</Text>}
              {progress.error ? (
                <View style={styles.noteRow}>
                  <ErrorText>{progress.error}</ErrorText>
                  {!progress.ready && <LinkButton label={t('Try again')} onPress={progress.reload} />}
                </View>
              ) : (
                progress.ready &&
                answerable &&
                !countsIfPlayedToday && <Body style={styles.lateNote}>{t('This day is more than {0} days ago: it goes into your Library but won’t count for your streak.', STREAK_REPAIR_DAYS)}</Body>
              )}
            </View>
          ) : (
            <Animated.View entering={FadeInDown.springify().damping(14)}>
              <Block flat color={correct ? colors.correct : colors.blush} style={styles.result}>
                <Display style={styles.resultLine} accessibilityLiveRegion="polite">
                  {correct ? t('You got it.') : t('Not this time—but now you know.')}
                </Display>
                <View style={styles.resultActions}>
                  <Button label={shareFailed ? t('Share failed') : t('Share')} tone="white" size="sm" icon="share" onPress={() => void share()} />
                  <Button label={t('Read the story')} tone="white" size="sm" icon="down" onPress={() => onScrollTo?.(storyY.current)} />
                </View>
                {!account.ready && account.status !== 'loading' && (
                  <View style={styles.saveStreak}>
                    <Body style={styles.saveStreakText}>{t('Keep your streak on every device.')}</Body>
                    <LinkButton label={t('Sign in to save it')} onPress={() => account.requireSignIn('/')} />
                  </View>
                )}
              </Block>
            </Animated.View>
          )}
        </Rise>
      </View>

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
            <Body style={styles.summary}>{question.summary}</Body>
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
  root: { gap: 30 },
  pending: { gap: 12 },
  pendingTitle: { fontSize: 26, lineHeight: 29, letterSpacing: -1 },
  panel: { gap: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  metaDate: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.muted },
  ask: { gap: 4 },
  eyebrow: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.muted },
  question: { fontSize: 25, lineHeight: 28, letterSpacing: -1 },
  options: { gap: 7 },
  submitArea: { gap: 10, marginTop: 2 },
  next: { textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  noteRow: { gap: 6 },
  lateNote: { fontSize: 13, lineHeight: 19, color: colors.muted },
  result: { gap: 12, padding: 18 },
  resultLine: { fontSize: 22, lineHeight: 26, letterSpacing: -0.8 },
  resultActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  saveStreak: { gap: 4 },
  saveStreakText: { fontSize: 14 },
  story: { gap: 22 },
  storyHead: { gap: 12, alignItems: 'flex-start' },
  answerTitle: { fontSize: 36, lineHeight: 39, letterSpacing: -1.4 },
  summary: { fontSize: 17, lineHeight: 26 },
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
