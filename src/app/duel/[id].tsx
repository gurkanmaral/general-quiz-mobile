import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import type { DuelResponse } from '@/contracts';
import { useAccount } from '@/lib/account';
import { ApiProblemError, answerDuel, createDuel, fetchDuel } from '@/lib/api';
import { duelError, opponentName } from '@/lib/duels';
import { duelLink, shareText } from '@/lib/share';
import { localize, t } from '@/lib/translate';
import { QuestionRun } from '@/components/QuestionRun';
import { BackBar, Screen } from '@/ui/Screen';
import { Avatar, Block, Body, Button, Display, ErrorText, Kicker, Note, Skeleton } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';

function Marks({ name, avatar, results, total }: { name: string; avatar: Parameters<typeof Avatar>[0]['id']; results: readonly boolean[] | null; total: number }) {
  return (
    <View style={styles.side}>
      <Avatar id={avatar} size={62} />
      <Text style={styles.sideName} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.sideScore}>{results ? results.filter(Boolean).length : '?'}</Text>
      <View style={styles.marks} accessible accessibilityLabel={t('Answers of {0}', name)}>
        {Array.from({ length: total }, (_, position) => {
          const result = results?.[position];
          return (
            <View key={position} style={[styles.mark, { backgroundColor: result === undefined ? colors.white : result ? colors.up : colors.down }]}>
              <Text style={[styles.markText, result === undefined && { color: colors.ink }]}>{result === undefined ? '·' : result ? '✓' : '×'}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function DuelResult({ data }: { data: DuelResponse }) {
  const { duel } = data;
  const { me } = useAccount();
  const name = opponentName(duel);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const send = () => shareText(`${t('I got {0}/{1} on KNO. ({2}). Can you beat me?', data.mine.filter(Boolean).length, duel.total, localize(duel.quiz.title))}\n${duelLink(duel.linkToken ?? '')}`);
  const again = async () => {
    if (!duel.opponent) return;
    setBusy(true);
    setError(null);
    try {
      const { id } = await createDuel({ friendId: duel.opponent.id, quizSlug: duel.quiz.slug });
      router.replace(`/duel/${id}` as Href);
    } catch (caught) {
      setError(duelError(caught));
      setBusy(false);
    }
  };
  return (
    <Block radius={32} style={styles.card}>
      <Kicker>{localize(duel.quiz.title)}</Kicker>
      <Display style={styles.title} accessibilityRole="header">
        {duel.outcome === 'won' ? t('You won!') : duel.outcome === 'lost' ? t('{0} won this one.', name) : duel.outcome === 'draw' ? t('It’s a draw!') : t('Your part is done.')}
      </Display>
      {!duel.outcome && <Body>{duel.opponent ? t('{0} hasn’t finished yet. You’ll get a notification with the result.', name) : t('Now send the link. The first one to open it plays the same questions.')}</Body>}
      <View style={styles.sides}>
        <Marks name={t('You')} avatar={me?.avatar ?? null} results={data.mine} total={duel.total} />
        <Marks name={name} avatar={duel.opponent?.avatar ?? null} results={data.theirs} total={duel.total} />
      </View>
      {error && <ErrorText>{error}</ErrorText>}
      {duel.linkToken && <Button size="lg" icon="share" label={t('Send the challenge')} onPress={() => void send()} />}
      {duel.outcome && <Button size="lg" label={t('Rematch')} busy={busy} onPress={() => void again()} />}
      <Button tone="sky" label={t('Back to Friends')} onPress={() => router.dismissTo('/friends')} />
    </Block>
  );
}

type State = { status: 'loading' } | { status: 'error'; notFound: boolean } | { status: 'ready'; data: DuelResponse; playing: boolean };

/** One Duel (`/duel/<id>`): play your questions whenever you like, then compare. */
export default function DuelScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const { status, ready, requireSignIn } = useAccount();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const top = () => scroll.current?.scrollTo({ y: 0, animated: false });
  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` loads the Duel again.
  useEffect(() => {
    if (!ready) return;
    let live = true;
    setState({ status: 'loading' });
    fetchDuel(id).then(
      (data) => live && setState({ status: 'ready', data, playing: data.mine.length < data.duel.total }),
      (caught: unknown) => live && setState({ status: 'error', notFound: caught instanceof ApiProblemError && caught.status === 404 }),
    );
    return () => {
      live = false;
    };
  }, [id, ready, attempt]);
  const reload = () => {
    setAttempt((value) => value + 1);
    top();
  };
  const duel = state.status === 'ready' ? state.data.duel : null;
  const title = duel ? (duel.opponent ? t('Duel with {0}', duel.opponent.username) : t('Duel by link')) : t('Duels');
  return (
    <Screen scrollRef={scroll} header={<BackBar title={title} />}>
      {!ready ? (
        status !== 'loading' && <Note action={{ label: t('Sign in'), onPress: () => requireSignIn(`/duel/${id}`) }}>{t('Sign in to play this Duel.')}</Note>
      ) : state.status === 'loading' ? (
        <Skeleton count={1} height={420} />
      ) : state.status === 'error' ? (
        <Note tone="error" action={state.notFound ? undefined : { label: t('Try again'), onPress: reload }}>
          {state.notFound ? t('This Duel doesn’t exist anymore.') : t("Couldn't load the Duel.")}
        </Note>
      ) : state.playing ? (
        <QuestionRun
          key={attempt}
          title={localize(state.data.duel.quiz.title)}
          questions={state.data.questions}
          start={state.data.mine.length}
          answer={(position, selectedIndex) => answerDuel(id, { position, selectedIndex })}
          note={(reveal) => `${reveal.score} / ${state.data.duel.total}`}
          // Answered on another device: the first answer counts, go on.
          passed="duels.alreadyAnswered"
          returnTo={`/duel/${id}`}
          onNext={top}
          onDone={reload}
        />
      ) : (
        <DuelResult data={state.data} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 14 },
  title: { fontSize: 36, lineHeight: 39, letterSpacing: -1.4 },
  sides: { flexDirection: 'row', gap: 10 },
  side: { flex: 1, alignItems: 'center', gap: 6, padding: 14, borderRadius: 26, backgroundColor: colors.panel },
  sideName: { fontFamily: fonts.bodyHeavy, fontSize: 14.5, color: colors.ink },
  sideScore: { fontFamily: fonts.display, fontSize: 52, lineHeight: 58, letterSpacing: -2.4, color: colors.ink },
  marks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
  mark: { width: 21, height: 21, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: fonts.bodyBlack, fontSize: 12, lineHeight: 15, color: colors.white },
});
