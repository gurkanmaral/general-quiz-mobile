import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useAccount } from '@/lib/account';
import { useDailyQuestion } from '@/lib/dailyContent';
import { answerAt, answersOf, isComplete, type DailyHistory } from '@/lib/dailyHistory';
import { useFriendsBoard } from '@/lib/friendsToday';
import { useProgress } from '@/lib/progress';
import { buildShareText, shareText, webHome } from '@/lib/share';
import { AppHeader, BackBar, Screen } from '@/ui/Screen';
import { Body, Button, Display, Icon, Label, PressBlock, Skeleton } from '@/ui/kit';
import { colors, fonts, islandFor, islandPages } from '@/ui/theme';
import { DailyQuestionView, StepChips } from './DailyView';
import { DayStart } from './DayStart';
import { DaySummary } from './DaySummary';
import { WeekStrip } from './Week';
import { ReminderOffer } from '@/components/ReminderCard';
import { LOCALE, t } from '@/lib/translate';

/** Which of the player's Dailies this is, counted in played days. */
const issueNumber = (history: DailyHistory, key: string) => Object.keys(history.plays).filter((answered) => answered < key).length + 1;

/**
 * Today (the first tab) or a Library day (`/day/<date>`). Before the first answer a player with
 * Friends sees where everyone is; each question takes the screen in its island's colour; a finished
 * day becomes a postcard.
 */
export function DailyScreen({ viewKey }: { viewKey: string }) {
  const progress = useProgress();
  const { today, reload, history, ready, streak } = progress;
  const account = useAccount();
  const { width } = useWindowDimensions();
  const isToday = viewKey === today;
  const scroll = useRef<ScrollViewInstance>(null);
  const daily = useDailyQuestion(viewKey, history.plays[viewKey]?.questionId);
  const questions = daily.status === 'ready' ? daily.questions : [];
  const size = questions.length;
  const [step, setStep] = useState(0);
  /** The player left the start map. */
  const [started, setStarted] = useState(false);
  /** The player went back from the finished day into one of its stories. */
  const [reading, setReading] = useState(false);
  /** The last answer first shows its own story; the postcard waits for "See your day". */
  const [justAnswered, setJustAnswered] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);
  const [refreshes, setRefreshes] = useState(0);
  const date = new Date(`${viewKey}T12:00:00`);
  const dateLabel = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', month: 'long', day: 'numeric' }).format(date);

  // The first unanswered question when the day opens; answering does not move it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new day, a new set or a loaded history moves the step.
  useEffect(() => {
    const open = questions.findIndex((_, position) => !answerAt(history, viewKey, position));
    setStep(open === -1 ? Math.max(0, size - 1) : open);
    setReading(false);
    setStarted(false);
    setJustAnswered(false);
  }, [viewKey, size, ready]);

  const answers = answersOf(history, viewKey);
  const dayDone = size > 0 && isComplete(history, viewKey);
  const answeredCount = answers.length;
  const summary = size > 1 && dayDone && !reading && !justAnswered;

  const board = useFriendsBoard(isToday && account.ready ? today : null, `${dayDone}:${refreshes}`);
  const rows = isToday && board && board.rows.length > 1 ? board.rows : [];
  const untouched = isToday && size > 1 && account.ready && ready && answeredCount === 0 && !started;
  const atStart = untouched && rows.length > 1;
  // The question would only flash by before the start map; wait for the board instead.
  const settling = account.status === 'loading' || (untouched && board === undefined);
  const question = questions[Math.min(step, Math.max(0, size - 1))];
  const asking = Boolean(question) && !summary && !atStart && !settling;

  // Once answered, the way on is always under the thumb: nobody has to read to continue.
  const answered = asking && Boolean(answerAt(history, viewKey, step));
  const unanswered = questions.map((_, at) => at).filter((at) => !answerAt(history, viewKey, at));
  const nextOpen = unanswered.find((at) => at > step) ?? unanswered[0] ?? step;

  const top = useCallback(() => scroll.current?.scrollTo({ y: 0, animated: false }), []);
  const goTo = (position: number) => {
    setStep(position);
    setJustAnswered(false);
    setReading(dayDone);
    top();
  };
  const openSummary = () => {
    setReading(false);
    setJustAnswered(false);
    top();
  };

  const shareAsText = async () => {
    const play = history.plays[viewKey];
    if (!play) return;
    const score = size > 1 ? answers.map(({ play: answer }) => answer.correct) : undefined;
    setShareFailed(!(await shareText(buildShareText({ issue: issueNumber(history, viewKey), correct: play.correct, score, streak: streak.current, url: webHome }))));
  };

  const ground = asking && question ? islandPages[islandFor(question.category)] : colors.paper;
  return (
    <Screen
      scrollRef={scroll}
      ground={ground}
      footerGround={ground}
      footer={
        !answered ? undefined : size > 1 ? (
          <Button size="lg" icon="arrow" label={dayDone ? t('See your day') : t('On to the {0} island', t(questions[nextOpen]?.category ?? ''))} onPress={() => (dayDone ? openSummary() : goTo(nextOpen))} testID="next" />
        ) : (
          <Button size="lg" icon="share" label={shareFailed ? t('Share failed') : t('Share as text')} onPress={() => void shareAsText()} />
        )
      }
      bare={asking}
      // A question has the screen to itself; the brand and account bar is on every other page.
      header={isToday ? asking ? undefined : <AppHeader /> : <BackBar title={dateLabel} right={<Button size="sm" tone="white" icon="arrow" label={t('Back to today')} onPress={() => router.navigate('/')} />} />}
      contentStyle={styles.content}
      onRefresh={
        isToday
          ? () => {
              reload();
              void account.refresh();
              setRefreshes((value) => value + 1);
            }
          : undefined
      }
    >
      {account.banner && isToday && (
        <View style={styles.banner}>
          <Body style={styles.bannerText}>{account.banner}</Body>
          <Pressable onPress={account.dismissBanner} accessibilityLabel={t('Dismiss')} hitSlop={10}>
            <Icon name="close" size={18} />
          </Pressable>
        </View>
      )}
      {daily.status === 'error' ? (
        <View style={styles.pending}>
          <Display style={styles.pendingTitle}>{daily.notScheduled ? t('No question yet') : t("Couldn't load the question")}</Display>
          <Body>{daily.notScheduled ? t('Nothing is scheduled for this day yet. Check back soon.') : t('Check your connection and try again.')}</Body>
          {!daily.notScheduled && <Button label={t('Try again')} onPress={daily.retry} />}
        </View>
      ) : !question || settling ? (
        <View style={styles.pending}>
          <Skeleton count={1} height={360} label={t("Loading today's questions")} />
        </View>
      ) : atStart ? (
        <DayStart questions={questions} rows={rows} today={today} dateLabel={dateLabel} width={Math.min(width, 520)} onStart={() => { setStarted(true); top(); }} />
      ) : (
        <View style={styles.page}>
          {summary ? (
            <DaySummary
              score={answers.filter(({ play }) => play.correct).length}
              total={size}
              streak={streak.current}
              dateLabel={dateLabel}
              isToday={isToday}
              stops={questions.map((item, position) => ({ island: islandFor(item.category), correct: Boolean(answerAt(history, viewKey, position)?.correct) }))}
              missed={questions.filter((_, position) => !answerAt(history, viewKey, position)?.correct).map((item) => t(item.category))}
              rows={rows}
              signedIn={account.ready}
              width={Math.min(width, 560) - 40}
              steps={<StepChips questions={questions} history={history} viewKey={viewKey} current={null} onStep={goTo} />}
              onShareText={() => void shareAsText()}
              shareFailed={shareFailed}
              onSignIn={!account.ready && account.status !== 'loading' ? () => account.requireSignIn('/') : null}
            />
          ) : (
            <DailyQuestionView
              key={`${viewKey}:${question.id}`}
              viewKey={viewKey}
              question={question}
              questions={questions}
              position={step}
              dateLabel={dateLabel}
              onStep={goTo}
              onAnswer={() => setJustAnswered(true)}
              onTop={() => scroll.current?.scrollTo({ y: 0, animated: true })}
            />
          )}
        </View>
      )}
      {isToday && (
        <View style={[styles.page, styles.more]}>
          {!asking && <ReminderOffer />}
          {!asking && <WeekStrip />}
          <PressBlock radius={24} flat onPress={() => router.push('/library')} accessibilityRole="link" style={styles.libraryLink}>
            <View style={styles.libraryBody}>
              <Label>{t('Missed one?')}</Label>
              <Display style={styles.libraryTitle}>{t('Open the Library')}</Display>
            </View>
            <Icon name="arrow" size={22} />
          </PressBlock>
          <Pressable onPress={() => router.push('/privacy')} accessibilityRole="link" hitSlop={10}>
            <Text style={styles.footerLink}>Privacy · Gizlilik</Text>
          </Pressable>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 10, gap: 26 },
  page: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
  more: { gap: 26 },
  pending: { gap: 12, paddingHorizontal: 20 },
  pendingTitle: { fontSize: 26, lineHeight: 29, letterSpacing: -1 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, padding: 14, borderRadius: 20, backgroundColor: colors.mint },
  bannerText: { flex: 1, fontFamily: fonts.bodyBold },
  libraryLink: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 12 },
  libraryBody: { flex: 1, gap: 4 },
  libraryTitle: { fontSize: 22, letterSpacing: -0.8 },
  footerLink: { fontFamily: fonts.bodyHeavy, fontSize: 13, textDecorationLine: 'underline', color: colors.ink },
});
