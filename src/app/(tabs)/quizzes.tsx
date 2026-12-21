import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { QUESTION_CATEGORIES, type QuizSummary } from '@/contracts';
import { useAccount } from '@/lib/account';
import { createLobby, fetchQuizzes } from '@/lib/api';
import { storage } from '@/lib/storage';
import { AwardChips } from '@/components/Unlocks';
import { percent } from '@/lib/format';
import { AppHeader, Screen } from '@/ui/Screen';
import { Block, Body, Button, CategoryChip, Display, Icon, Kicker, Note, PageTitle, PressBlock, Skeleton } from '@/ui/kit';
import { Island } from '@/ui/islands/Island';
import { accents, colors, fonts, islandFor, islands } from '@/ui/theme';
import { localize, t, tx } from '@/lib/translate';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; quizzes: QuizSummary[] };
type Category = (typeof QUESTION_CATEGORIES)[number];
type Filter = 'All' | Category;

const FILTER_KEY = 'kno:quiz-category';

function readFilter(): Filter {
  const value = storage.getItem(FILTER_KEY);
  return value && (value === 'All' || (QUESTION_CATEGORIES as readonly string[]).includes(value)) ? (value as Filter) : 'All';
}

const countLabel = (count: number) => (count === 0 ? t('Coming soon') : count === 1 ? t('{0} quiz', count) : t('{0} quizzes', count));


function CategoryPicker({ quizzes, selected, onPick }: { quizzes: readonly QuizSummary[]; selected: Filter; onPick: (value: Filter) => void }) {
  const counts = new Map<string, number>();
  for (const quiz of quizzes) counts.set(quiz.category, (counts.get(quiz.category) ?? 0) + 1);
  const tiles: { value: Filter; count: number }[] = [
    { value: 'All', count: quizzes.length },
    ...QUESTION_CATEGORIES.map((category) => ({ value: category, count: counts.get(category) ?? 0 })),
  ];
  return (
    // A swipeable row on a phone, so the quizzes start on the first screen.
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catsScroll} contentContainerStyle={styles.cats} accessibilityLabel={t('Categories')}>
      {tiles.map((tile) => {
        const active = selected === tile.value;
        return (
          <PressBlock
            key={tile.value}
            outerStyle={styles.catOuter}
            radius={24}
            color={active ? colors.ink : tile.value === 'All' ? colors.white : islands[islandFor(tile.value)].tint}
            disabled={tile.count === 0}
            haptic="select"
            onPress={() => onPick(tile.value)}
            accessibilityState={{ selected: active }}
            style={styles.cat}
          >
            <View style={styles.catArt}>
              {tile.value === 'All' ? (
                <View style={styles.catAll}>
                  <Icon name="quizzes" size={20} />
                </View>
              ) : (
                <Island category={islandFor(tile.value)} scale={0.4} />
              )}
            </View>
            <Text style={[styles.catName, active && styles.catOn]}>{tile.value === 'All' ? t('All quizzes') : t(tile.value)}</Text>
            <Text style={[styles.catCount, active && styles.catOn]}>{countLabel(tile.count)}</Text>
          </PressBlock>
        );
      })}
    </ScrollView>
  );
}

function QuizCard({ quiz }: { quiz: QuizSummary }) {
  const { requireSignIn, status } = useAccount();
  const title = localize(quiz.title);
  const [opening, setOpening] = useState<'idle' | 'busy' | 'failed'>('idle');
  const play = () => {
    const target = `/play/${quiz.slug}`;
    if (requireSignIn(target)) router.push(`/play/${quiz.slug}`);
  };
  /** Opens a Lobby for this Quiz; the player becomes Host (FR-27). */
  const openLobby = async () => {
    if (!requireSignIn('/quizzes')) return;
    setOpening('busy');
    try {
      const { code } = await createLobby(quiz.slug);
      setOpening('idle');
      router.push(`/lobby/${code}`);
    } catch {
      setOpening('failed');
    }
  };
  return (
    <Block color={accents[quiz.theme] ?? colors.white} style={styles.quiz}>
      <View style={styles.quizTop}>
        <CategoryChip category={quiz.category} plain style={styles.quizChip} />
        <Text style={styles.quizMeta}>{t('{0} Q · {1} expert', quiz.questionCount, quiz.expertCount)}</Text>
      </View>
      <Display style={styles.quizTitle}>{title}</Display>
      <Body style={styles.quizText}>{localize(quiz.description)}</Body>
      <AwardChips awards={quiz.awards} />
      {quiz.record && (
        <View style={styles.record}>
          <View style={styles.meter} accessibilityRole="progressbar" accessibilityLabel={t('Answered correctly')} accessibilityValue={{ min: 0, max: 100, now: percent(quiz.record.correctShare) }}>
            <View style={[styles.meterFill, { width: `${percent(quiz.record.correctShare)}%` }]} />
          </View>
          <Body style={styles.recordText}>
            {tx('{0} answered correctly · {1}', <Text style={styles.bold}>{t('{0}%', percent(quiz.record.correctShare))}</Text>, quiz.record.gamesPlayed === 1 ? t('{0} game', quiz.record.gamesPlayed) : t('{0} games', quiz.record.gamesPlayed))}
          </Body>
        </View>
      )}
      <View style={styles.quizFoot}>
        <Text style={[styles.best, !quiz.best && styles.bestEmpty]}>
          {quiz.best ? (
            tx('Best {0}', <Text style={styles.bestScore}>{quiz.best.score}/{quiz.best.total}</Text>)
          ) : status === 'signedIn' ? (
            t('Not played yet')
          ) : (
            t('Sign in to play')
          )}
        </Text>
        <View style={styles.buttons}>
          <Button label={opening === 'failed' ? t('Try again') : t('Lobby')} tone="white" size="sm" busy={opening === 'busy'} onPress={() => void openLobby()} accessibilityLabel={t('Create Lobby for {0}', title)} />
          <Button label={t('Play')} tone="ink" size="sm" icon="play" onPress={play} accessibilityLabel={t('Play {0}', title)} />
        </View>
      </View>
    </Block>
  );
}

/** The Quizzes tab (FR-13): pick a Category, then quiz cards. Browsing is public; playing needs sign-in (FR-5). */
export default function QuizzesScreen() {
  const { status } = useAccount();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<Filter>(readFilter);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    let live = true;
    setState((current) => (current.status === 'ready' ? current : { status: 'loading' }));
    fetchQuizzes().then(
      (response) => live && setState({ status: 'ready', quizzes: response.quizzes }),
      () => live && setState({ status: 'error' }),
    ).finally(() => live && setRefreshing(false));
    return () => {
      live = false;
    };
  }, [status, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const pick = (value: Filter) => {
    setFilter(value);
    storage.setItem(FILTER_KEY, value);
  };

  return (
    <Screen
      header={<AppHeader />}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        retry();
      }}
    >
      <View style={styles.intro}>
        <Kicker>{t('Play a whole topic')}</Kicker>
        <PageTitle>{t('Quizzes')}</PageTitle>
        <Body>{t('Pick a topic, then a quiz. Ten questions a game; earn badges and titles as you master it.')}</Body>
      </View>
      {state.status === 'loading' && <Skeleton count={3} height={170} label={t('Loading quizzes')} />}
      {state.status === 'error' && (
        <Note tone="error" action={{ label: t('Try again'), onPress: retry }}>{t("Couldn't load the quizzes. Check your connection.")}</Note>
      )}
      {state.status === 'ready' && state.quizzes.length === 0 && <Note>{t('No quizzes yet — check back soon.')}</Note>}
      {state.status === 'ready' && state.quizzes.length > 0 && (
        <>
          <CategoryPicker quizzes={state.quizzes} selected={filter} onPick={pick} />
          <Display style={styles.groupTitle}>{filter === 'All' ? t('All quizzes') : t(filter)}</Display>
          <View style={styles.list}>
            {state.quizzes
              .filter((quiz) => filter === 'All' || quiz.category === filter)
              .map((quiz, index) => (
                <Animated.View key={quiz.slug} entering={FadeInDown.delay(index * 60).springify().damping(16)}>
                  <QuizCard quiz={quiz} />
                </Animated.View>
              ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 10, alignItems: 'flex-start' },
  // Bleed to the screen edges so the row visibly continues off-screen.
  catsScroll: { marginHorizontal: -18, flexGrow: 0 },
  // flex-start: a row ScrollView would otherwise stretch each tile's shadow past its face.
  cats: { gap: 8, paddingHorizontal: 18, paddingVertical: 6, alignItems: 'flex-start' },
  catOuter: { width: 124 },
  cat: { height: 118, padding: 13, gap: 1, justifyContent: 'flex-end' },
  catArt: { position: 'absolute', left: 6, top: 2, height: 62, justifyContent: 'center' },
  catAll: { width: 40, height: 40, marginLeft: 7, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lime },
  catOn: { color: colors.white },
  quizChip: { backgroundColor: colors.white },
  catName: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  catCount: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.ink },
  groupTitle: { fontSize: 30, letterSpacing: -1 },
  list: { gap: 16 },
  quiz: { padding: 16, gap: 10 },
  quizTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quizMeta: { fontFamily: fonts.bodyHeavy, fontSize: 12, color: colors.ink },
  quizTitle: { fontSize: 24, lineHeight: 26, letterSpacing: -0.7 },
  quizText: { fontSize: 14, lineHeight: 20 },
  record: { gap: 6 },
  meter: { height: 10, overflow: 'hidden', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.8)' },
  meterFill: { height: '100%', backgroundColor: colors.lime },
  recordText: { fontSize: 13 },
  bold: { fontFamily: fonts.bodyHeavy },
  quizFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 4 },
  best: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink },
  bestEmpty: { color: colors.muted },
  bestScore: { fontFamily: fonts.display, fontSize: 16 },
  buttons: { flexDirection: 'row', gap: 8 },
});
