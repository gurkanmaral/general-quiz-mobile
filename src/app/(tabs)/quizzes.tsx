import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MIXED_QUIZ_SLUG, QUESTION_CATEGORIES, type DuelSummary, type QuizSummary } from '@/contracts';
import { useAccount } from '@/lib/account';
import { createLobby, fetchDuels, fetchQuizzes, fetchReview } from '@/lib/api';
import { isMyTurn } from '@/lib/duels';
import { storage } from '@/lib/storage';
import { AwardChips } from '@/components/Unlocks';
import { percent } from '@/lib/format';
import { AppHeader, Screen } from '@/ui/Screen';
import { Avatar, Block, Body, Button, CategoryChip, Display, Icon, Note, PressBlock, Skeleton } from '@/ui/kit';
import { Island } from '@/ui/islands/Island';
import { colors, fonts, islandFor, islandPages, islands } from '@/ui/theme';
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
            outerStyle={active ? styles.catOuterOn : styles.catOuter}
            radius={32}
            flat
            color={!active ? 'rgba(255,255,255,0.5)' : tile.value === 'All' ? colors.white : islandPages[islandFor(tile.value)]}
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
                <Island category={islandFor(tile.value)} scale={active ? 0.66 : 0.48} />
              )}
            </View>
            <Text style={[styles.catName, active && styles.catNameOn]} numberOfLines={1}>{tile.value === 'All' ? t('All quizzes') : t(tile.value)}</Text>
            <Text style={styles.catCount}>{countLabel(tile.count)}</Text>
          </PressBlock>
        );
      })}
    </ScrollView>
  );
}

/** Who else has been here: a Friend waiting in a Duel first, else the best Friend's score. */
function FriendLine({ quiz, waiting }: { quiz: QuizSummary; waiting: DuelSummary | undefined }) {
  const best = quiz.friends?.[0];
  if (waiting?.opponent) {
    return (
      <Pressable onPress={() => router.push(`/duel/${waiting.id}` as Href)} accessibilityRole="link" style={styles.friend}>
        <Avatar id={waiting.opponent.avatar} size="sm" />
        <Text style={[styles.friendText, styles.friendLink]}>{t('{0} is waiting for you in a Duel', waiting.opponent.username)}</Text>
      </Pressable>
    );
  }
  if (!best) return null;
  return (
    <View style={styles.friend}>
      <Avatar id={best.player.avatar} size="sm" />
      <Text style={styles.friendText}>{t('{0} got {1}/{2}', best.player.username, best.best.score, best.best.total)}</Text>
    </View>
  );
}

/** Missed questions that are due again; hidden until there are any. */
function MistakesLink({ ready }: { ready: boolean }) {
  const [due, setDue] = useState<number | null>(null);
  useFocusEffect(
    useCallback(() => {
      if (!ready) return setDue(null);
      let live = true;
      fetchReview().then(
        (body) => live && setDue(body.total > 0 ? body.dueCount : null),
        () => {},
      );
      return () => {
        live = false;
      };
    }, [ready]),
  );
  if (due === null) return null;
  return (
    <PressBlock radius={28} flat color={islands.Music.tint} onPress={() => router.push('/review')} accessibilityRole="link" style={styles.mixed}>
      <Text style={styles.mixedIcon}>🔁</Text>
      <View style={styles.mixedText}>
        <Display style={styles.mixedTitle}>{t('My mistakes')}</Display>
        <Body style={styles.quizText}>{due === 0 ? t('Nothing due today') : due === 1 ? t('1 question is back') : t('{0} questions are back', due)}</Body>
      </View>
    </PressBlock>
  );
}

/** A live game with questions from every topic. */
function MixedLobby() {
  const { requireSignIn } = useAccount();
  const [opening, setOpening] = useState<'idle' | 'busy' | 'failed'>('idle');
  const open = async () => {
    if (!requireSignIn('/quizzes')) return;
    setOpening('busy');
    try {
      const { code } = await createLobby(MIXED_QUIZ_SLUG);
      setOpening('idle');
      router.push(`/lobby/${code}`);
    } catch {
      setOpening('failed');
    }
  };
  return (
    <PressBlock radius={28} flat color={islands.Books.tint} disabled={opening === 'busy'} onPress={() => void open()} style={styles.mixed} testID="mixed-lobby">
      <Text style={styles.mixedIcon}>🎲</Text>
      <View style={styles.mixedText}>
        <Display style={styles.mixedTitle}>{t('Mixed Lobby')}</Display>
        <Body style={styles.quizText}>{opening === 'failed' ? t("Couldn't open the Lobby. Try again.") : t('Play live with friends, questions from every topic.')}</Body>
      </View>
    </PressBlock>
  );
}

function QuizCard({ quiz, waiting }: { quiz: QuizSummary; waiting: DuelSummary | undefined }) {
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
    <Block radius={32} style={styles.quiz}>
      <View style={styles.quizTop}>
        <CategoryChip category={quiz.category} />
        <Text style={styles.quizMeta}>{t('{0} Q · {1} expert', quiz.questionCount, quiz.expertCount)}</Text>
      </View>
      <Display style={styles.quizTitle}>{title}</Display>
      <Body style={styles.quizText}>{localize(quiz.description)}</Body>
      <FriendLine quiz={quiz} waiting={waiting} />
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
          <Button label={opening === 'failed' ? t('Try again') : t('Open Lobby')} tone="sky" busy={opening === 'busy'} onPress={() => void openLobby()} accessibilityLabel={t('Create Lobby for {0}', title)} />
          <Button label={t('Play')} onPress={play} accessibilityLabel={t('Play {0}', title)} />
        </View>
      </View>
    </Block>
  );
}

/** The Quizzes tab (FR-13): pick a Category, then quiz cards. Browsing is public; playing needs sign-in (FR-5). */
export default function QuizzesScreen() {
  const { status, ready } = useAccount();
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

  const [duels, setDuels] = useState<DuelSummary[]>([]);
  useFocusEffect(
    useCallback(() => {
      if (!ready) return setDuels([]);
      let live = true;
      fetchDuels().then(
        (body) => live && setDuels(body.duels),
        () => {},
      );
      return () => {
        live = false;
      };
    }, [ready]),
  );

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
        <Display style={styles.title} accessibilityRole="header">
          {t('Which island shall we land on?')}
        </Display>
        <Body>{t('Ten questions a game; earn badges and titles as you master it.')}</Body>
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
                  <QuizCard quiz={quiz} waiting={duels.find((duel) => duel.quiz.slug === quiz.slug && isMyTurn(duel))} />
                </Animated.View>
              ))}
          </View>
          <MistakesLink ready={ready} />
          <MixedLobby />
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
  catOuter: { width: 112 },
  catOuterOn: { width: 156 },
  cat: { height: 172, paddingHorizontal: 8, paddingBottom: 14, gap: 1, alignItems: 'center', justifyContent: 'flex-end' },
  catArt: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  catAll: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lime },
  catName: { fontFamily: fonts.display, fontSize: 16, letterSpacing: -0.4, color: colors.ink },
  catNameOn: { fontSize: 21 },
  catCount: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.ink },
  title: { fontSize: 34, lineHeight: 37, letterSpacing: -1.4 },
  friend: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 },
  friendText: { flex: 1, fontFamily: fonts.bodyHeavy, fontSize: 14.5, color: colors.ink },
  friendLink: { textDecorationLine: 'underline' },
  mixed: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  mixedIcon: { fontSize: 34 },
  mixedText: { flex: 1, gap: 2 },
  mixedTitle: { fontSize: 20 },
  groupTitle: { fontSize: 30, letterSpacing: -1 },
  list: { gap: 16 },
  quiz: { padding: 20, gap: 11 },
  quizTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quizMeta: { fontFamily: fonts.bodyHeavy, fontSize: 12, color: colors.ink },
  quizTitle: { fontSize: 25, lineHeight: 28, letterSpacing: -0.7 },
  quizText: { fontSize: 14, lineHeight: 20 },
  record: { gap: 6 },
  meter: { height: 10, overflow: 'hidden', borderRadius: 999, backgroundColor: colors.panel },
  meterFill: { height: '100%', backgroundColor: colors.lime },
  recordText: { fontSize: 13 },
  bold: { fontFamily: fonts.bodyHeavy },
  quizFoot: { gap: 12, marginTop: 2 },
  best: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.ink },
  bestEmpty: { color: colors.muted },
  bestScore: { fontFamily: fonts.display, fontSize: 16 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
