import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, type ScrollViewInstance } from 'react-native';
import type { ReviewResponse } from '@/contracts';
import { useAccount } from '@/lib/account';
import { answerReview, fetchReview } from '@/lib/api';
import { LOCALE, t } from '@/lib/translate';
import { QuestionRun } from '@/components/QuestionRun';
import { BackBar, Screen } from '@/ui/Screen';
import { Block, Body, Button, Display, Note, Skeleton } from '@/ui/kit';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: ReviewResponse };

const dayOf = (iso: string | null) => (iso ? new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' }).format(new Date(iso)) : '');

/** "My mistakes" (`/review`): missed questions come back after a few days until they stick. */
export default function ReviewScreen() {
  const { status, ready, requireSignIn } = useAccount();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [round, setRound] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const top = () => scroll.current?.scrollTo({ y: 0, animated: false });
  // biome-ignore lint/correctness/useExhaustiveDependencies: `round` asks for the list again.
  useEffect(() => {
    if (!ready) return;
    let live = true;
    setState({ status: 'loading' });
    fetchReview().then(
      (data) => live && setState({ status: 'ready', data }),
      () => live && setState({ status: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [ready, round]);
  const reload = () => {
    setRound((value) => value + 1);
    top();
  };
  const data = state.status === 'ready' ? state.data : null;
  return (
    <Screen scrollRef={scroll} header={<BackBar title={t('My mistakes')} />}>
      {!ready ? (
        status !== 'loading' && <Note action={{ label: t('Sign in'), onPress: () => requireSignIn('/review') }}>{t('Sign in to see the questions you missed.')}</Note>
      ) : state.status === 'error' ? (
        <Note tone="error" action={{ label: t('Try again'), onPress: reload }}>
          {t("Couldn't load your missed questions.")}
        </Note>
      ) : !data ? (
        <Skeleton count={1} height={420} />
      ) : data.due.length > 0 ? (
        <QuestionRun
          key={round}
          title={t('My mistakes')}
          questions={data.due}
          answer={(index, selectedIndex) => answerReview(data.due[index]!.slug, selectedIndex)}
          note={(reveal) => (reveal.learned ? t('learned, it won’t come back') : reveal.nextInDays === 1 ? t('back tomorrow') : t('back in {0} days', reveal.nextInDays ?? 0))}
          passed="review.notDue"
          returnTo="/review"
          onNext={top}
          onDone={reload}
        />
      ) : (
        <Block radius={32} style={styles.card}>
          <Display style={styles.title}>{data.total === 0 ? t('Nothing to repeat.') : t('All done for now.')}</Display>
          <Body>
            {data.total === 0
              ? t('Questions you miss come back here after a day, then after 3 and 7 days, until you know them.')
              : data.total === 1
                ? t('1 question is resting. It comes back on {0}.', dayOf(data.nextDueAt))
                : t('{0} questions are resting. The next one comes back on {1}.', data.total, dayOf(data.nextDueAt))}
          </Body>
          <Button tone="sky" label={t('Back to Quizzes')} onPress={() => router.dismissTo('/quizzes')} />
        </Block>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 22, gap: 14 },
  title: { fontSize: 34, lineHeight: 37, letterSpacing: -1.3 },
});
