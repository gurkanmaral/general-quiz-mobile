import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { LOBBY_COMMANDS, type LobbyPlayer, type LobbyStanding, type LobbyState } from '@/contracts';
import { nameWithTitle, useAccount } from '@/lib/account';
import { haptics } from '@/lib/haptics';
import { ReportQuestion } from '@/components/ReportQuestion';
import { UnlockCelebration } from '@/components/Unlocks';
import { Avatar, Block, Body, Button, Chip, Display, Kicker, LinkButton } from '@/ui/kit';
import { colors, fonts, night } from '@/ui/theme';
import { TeamBoard, teamName } from './Teams';
import { isGuest, useCountdown, type Send } from './useLobby';
import { localize, t } from '@/lib/translate';

/** Players still in the Lobby who are playing this game (they're on the leaderboard). */
function playersInGame(state: LobbyState): LobbyPlayer[] {
  return state.leaderboard.flatMap((row) => state.players.find((player) => player.id === row.userId) ?? []);
}

const ranksOf = (rows: LobbyStanding[]) => new Map(rows.map((row) => [row.userId, row.rank]));

/** Each player's rank on the leaderboard before the current one, to show who climbed after a reveal. */
function usePreviousRanks(rows: LobbyStanding[]): Map<string, number> {
  const key = rows.map((row) => `${row.userId}:${row.rank}:${row.score}`).join('|');
  const [memory, setMemory] = useState(() => ({ key, ranks: ranksOf(rows), previous: new Map<string, number>() }));
  if (memory.key !== key) {
    setMemory({ key, ranks: ranksOf(rows), previous: memory.ranks });
    return memory.ranks;
  }
  return memory.previous;
}

function StandingChip({ state, player, gained }: { state: LobbyState; player: LobbyPlayer | undefined; gained: number | null }) {
  if (!player) return <Text style={styles.quiet}>{t('Left')}</Text>;
  if (!player.connected) return <Text style={styles.quiet}>{t('Reconnecting…')}</Text>;
  if (state.phase === 'reveal') {
    if (gained === null) return null;
    return (
      <Animated.View entering={ZoomIn.springify().damping(10)}>
        {gained > 0 ? <Chip label={`+${gained}`} color={colors.lime} /> : <Text style={styles.quiet}>+0</Text>}
      </Animated.View>
    );
  }
  if (state.phase !== 'question') return null;
  return player.answered ? (
    <Animated.View key="in" entering={ZoomIn.springify().damping(10)}>
      <Chip label={t('✓ Locked in')} color={colors.lime} />
    </Animated.View>
  ) : (
    <Text style={styles.quiet}>{t('Thinking…')}</Text>
  );
}

/**
 * Live standings under the Question and the reveal: avatars, who has answered, points won and rank
 * moves. Rows slide to their new place when the order changes (layout animation).
 */
export function LiveStandings({ state }: { state: LobbyState }) {
  const previous = usePreviousRanks(state.leaderboard);
  const revealing = state.phase === 'reveal';
  const step = state.question ?? state.reveal;
  const most = Math.max(1, ...state.leaderboard.map((row) => row.score));
  return (
    <View style={styles.standings}>
      <View style={styles.standingsHead}>
        <Display style={styles.standingsTitle}>{t('Standings')}</Display>
        {step && (
          <Text style={styles.quiet}>
            {step.index + 1} / {step.total}
          </Text>
        )}
      </View>
      <TeamBoard state={state} />
      <View style={styles.standingsList} accessibilityLabel={t('Leaderboard')}>
        {state.leaderboard.map((row) => {
          const player = state.players.find((item) => item.id === row.userId);
          const gained = revealing ? (state.reveal?.results.find((result) => result.userId === row.userId)?.points ?? null) : null;
          const before = previous.get(row.userId);
          const move = revealing && before !== undefined ? before - row.rank : 0;
          const me = row.userId === state.me;
          const offline = Boolean(player && !player.connected);
          return (
            <Animated.View key={row.userId} layout={LinearTransition.springify().damping(17).stiffness(140)} style={[styles.row, me && styles.rowMe, offline && styles.rowOffline]}>
              <View style={[styles.reach, { width: `${(row.score / most) * 100}%` }]} />
              <View style={[styles.rank, row.rank === 1 && styles.rankFirst]}>
                <Text style={styles.rankText}>{row.rank}</Text>
              </View>
              <Avatar id={player?.avatar ?? null} />
              <View style={styles.rowName}>
                <Text style={[styles.rowUser, styles.onNight]} numberOfLines={1}>
                  {player?.username ?? t('Someone who left')}
                  {me && <Text style={styles.quiet}>{t(' · you')}</Text>}
                </Text>
                <StandingChip state={state} player={player} gained={gained} />
              </View>
              <View style={styles.rowScore}>
                <Animated.Text key={row.score} entering={gained ? ZoomIn.springify().damping(8) : undefined} style={[styles.score, styles.onNight]}>
                  {row.score}
                </Animated.Text>
                {move !== 0 && (
                  <Text style={[styles.move, { color: move > 0 ? '#b6f09a' : '#ffb7ab' }]} accessibilityLabel={`${move > 0 ? 'up' : 'down'} ${Math.abs(move)}`}>
                    {move > 0 ? '▲' : '▼'} {Math.abs(move)}
                  </Text>
                )}
              </View>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

/** Who has locked in an answer: avatars that light up, a meter and one clear line. */
function AnswerTracker({ state, locked }: { state: LobbyState; locked: boolean }) {
  const players = playersInGame(state);
  const total = players.length;
  const answered = players.filter((player) => player.answered).length;
  const everyone = total > 0 && answered === total;
  let line: string;
  if (total <= 1) line = locked ? t('Locked in!') : t('Pick your answer before the timer runs out.');
  else if (everyone) line = locked ? t("Locked in! Everyone's in.") : t("Everyone's in!");
  else if (locked) line = t('Locked in! Waiting for {0} more…', total - answered);
  else line = t('{0} of {1} locked in', answered, total);
  return (
    <View style={styles.tracker}>
      {total > 1 && (
        <>
          <View style={styles.faces} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {players.map((player) => (
              <View key={player.id}>
                <Avatar id={player.avatar} size="sm" faded={!player.answered} />
                {player.answered && (
                  <Animated.View entering={ZoomIn.springify().damping(9)} style={styles.check}>
                    <Text style={styles.checkText}>✓</Text>
                  </Animated.View>
                )}
              </View>
            ))}
          </View>
          <View style={styles.meter}>
            <Animated.View layout={LinearTransition} style={[styles.meterFill, { width: `${(answered / total) * 100}%` }]} />
          </View>
        </>
      )}
      <Text style={styles.trackerLine} accessibilityLiveRegion="polite">
        {line}
      </Text>
    </View>
  );
}

const RING = 104;
const RING_STROKE = 9;
const RING_LENGTH = Math.PI * (RING - RING_STROKE);

/** The countdown as a ring that empties. A buzz at 5 seconds if you haven't answered. */
function TimerRing({ left, limit, answered }: { left: number; limit: number; answered: boolean }) {
  const seconds = Math.ceil(left / 1000);
  useEffect(() => {
    if (seconds === 5 && !answered) haptics.warn();
  }, [seconds, answered]);
  const radius = (RING - RING_STROKE) / 2;
  return (
    <View style={styles.ring} accessible accessibilityRole="timer" accessibilityLabel={t('{0} seconds left', seconds)}>
      <Svg width={RING} height={RING} style={styles.ringArt}>
        <Circle cx={RING / 2} cy={RING / 2} r={radius} fill="none" stroke={night.raised} strokeWidth={RING_STROKE} />
        {left > 0 && <Circle cx={RING / 2} cy={RING / 2} r={radius} fill="none" stroke={left <= 5000 ? '#ff8a7a' : colors.yellow} strokeWidth={RING_STROKE} strokeLinecap="round" strokeDasharray={[(RING_LENGTH * left) / limit, RING_LENGTH]} />}
      </Svg>
      <Text style={styles.ringText} allowFontScaling={false}>
        {seconds}
      </Text>
    </View>
  );
}

/** The four answers as big coloured keys, two by two. */
function NightOptions({ options, chosen, correct, disabled, onPick }: { options: readonly string[]; chosen: number | null; /** Set at the reveal. */ correct?: number; disabled: boolean; onPick?: (index: number) => void }) {
  const revealed = correct !== undefined;
  return (
    <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('Answer choices')}>
      {options.map((option, index) => {
        const right = revealed && index === correct;
        const wrong = revealed && index === chosen && !right;
        const on = revealed ? right : index === chosen;
        const dim = (revealed || chosen !== null) && !on;
        return (
          <Pressable
            key={index}
            accessibilityRole="radio"
            accessibilityState={{ checked: index === chosen, disabled }}
            accessibilityLabel={`${option}${right ? ` ✓` : wrong ? ` ×` : ''}`}
            disabled={disabled}
            onPress={() => onPick?.(index)}
            style={({ pressed }) => [styles.option, { backgroundColor: night.options[index % night.options.length] }, on && styles.optionOn, dim && styles.optionDim, pressed && styles.optionPressed]}
            testID={`lobby-option-${index + 1}`}
          >
            <Text style={[styles.optionText, option.length > 28 && styles.optionTextLong]}>{option}</Text>
            {(right || wrong) && (
              <View style={[styles.optionMark, { backgroundColor: right ? colors.up : colors.down }]}>
                <Text style={styles.optionMarkText}>{right ? '✓' : '×'}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function QuestionView({ state, send }: { state: LobbyState; send: Send }) {
  const question = state.question!;
  const left = useCountdown(question.deadline, question.serverNow);
  const [picked, setPicked] = useState<number | null>(null);
  const locked = question.myAnswer ?? picked;
  const answer = async (index: number) => {
    if (locked !== null) return;
    setPicked(index);
    haptics.press();
    const ack = await send(LOBBY_COMMANDS.answer, { index: question.index, selectedIndex: index });
    if (!ack.ok && ack.code !== 'lobby.alreadyAnswered') setPicked(null);
  };
  return (
    <View style={styles.ask}>
      <View style={styles.askHead}>
        <TimerRing left={left} limit={question.limitMs} answered={locked !== null} />
        <View style={styles.askMeta}>
          <Text style={styles.counter}>{t('Question {0} / {1}', question.index + 1, question.total)}</Text>
          <Text style={styles.eyebrow}>{question.difficulty === 'expert' ? `${t('Expert')} · ${localize(question.eyebrow)}` : localize(question.eyebrow)}</Text>
        </View>
      </View>
      <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.questionBlock}>
        <Display style={styles.question} accessibilityRole="header">
          {localize(question.text)}
        </Display>
        <NightOptions options={question.options.map(localize)} chosen={locked} disabled={locked !== null || left === 0} onPick={(index) => void answer(index)} />
      </Animated.View>
      <AnswerTracker state={state} locked={locked !== null} />
    </View>
  );
}

export function RevealView({ state }: { state: LobbyState }) {
  const reveal = state.reveal!;
  const mine = reveal.results.find((result) => result.userId === state.me);
  const correct = Boolean(mine?.correct);
  useEffect(() => {
    if (correct) haptics.correct();
    else haptics.wrong();
  }, [correct]);
  return (
    <View style={styles.ask}>
      <View style={styles.askMeta}>
        <Text style={styles.counter}>{t('Question {0} / {1}', reveal.index + 1, reveal.total)}</Text>
        <Text style={styles.eyebrow}>{reveal.index + 1 === reveal.total ? t('Final results next') : t('Next question soon')}</Text>
      </View>
      <Display style={styles.question}>{localize(reveal.text)}</Display>
      <NightOptions options={reveal.options.map(localize)} chosen={mine?.selectedIndex ?? null} correct={reveal.correctIndex} disabled />
      <Animated.View entering={FadeInDown.springify().damping(15)}>
        <Block flat radius={28} color={correct ? colors.correct : colors.blush} style={styles.reveal}>
          <Text style={styles.verdict} accessibilityLiveRegion="polite">
            {mine?.correct ? t('+{0} points!', mine.points) : mine?.selectedIndex === null ? t("Time's up — 0 points.") : t('Not this time — 0 points.')}
          </Text>
          <Display style={styles.answerTitle}>{localize(reveal.answerTitle)}</Display>
          <Body>{localize(reveal.summary)}</Body>
          {!isGuest(state) && <ReportQuestion key={reveal.questionSlug} questionSlug={reveal.questionSlug} source="lobby" returnTo={`/lobby/${state.code}`} />}
        </Block>
      </Animated.View>
    </View>
  );
}

/** The podium's sticky bottom bar: Play again for the Host, then Leave. */
export function PodiumActions({ state, send }: { state: LobbyState; send: Send }) {
  const isHost = state.hostId === state.me;
  return (
    <View style={styles.podiumActions}>
      {isHost ? <Button label={t('Play again')} size="lg" onPress={() => void send(LOBBY_COMMANDS.playAgain)} /> : <Body style={styles.center}>{t('The Host can start another round.')}</Body>}
      <Button label={t('Leave')} tone="white" onPress={() => router.navigate('/lobby')} />
    </View>
  );
}

export function PodiumView({ state }: { state: LobbyState }) {
  const { openSignIn } = useAccount();
  const ranking = state.podium?.ranking ?? [];
  const mine = ranking.find((row) => row.userId === state.me);
  const top = [ranking[1], ranking[0], ranking[2]].filter((row): row is (typeof ranking)[number] => Boolean(row));
  const heights: Record<number, number> = { 1: 150, 2: 118, 3: 98 };
  const steps: Record<number, string> = { 1: colors.cream, 2: colors.sky, 3: colors.blush };
  return (
    <View style={styles.podiumRoot}>
      <Block radius={28} style={styles.card}>
        <Kicker>{t('Final results · {0}', localize(state.quiz.title))}</Kicker>
        <Display style={styles.podiumTitle}>{mine?.rank === 1 ? t('You won!') : mine ? mine.rank === 2 ? t('You came 2nd') : mine.rank === 3 ? t('You came 3rd') : t('You came {0}th', mine.rank) : t('Podium')}</Display>
        {state.teams && (
          <>
            <Body>{state.teams[0]?.score === state.teams[1]?.score ? t('The teams are level!') : t('{0} wins!', teamName(state.teams[0]!.team))}</Body>
            <TeamBoard state={state} />
          </>
        )}
        <View style={styles.podium} accessibilityLabel={t('Podium')}>
          {top.map((row, index) => (
            <Animated.View key={row.userId} entering={FadeInDown.delay(250 + (2 - index) * 180).springify().damping(12)} style={styles.podiumCol}>
              <Avatar id={row.player.avatar} size="lg" />
              <Text style={styles.podiumName} numberOfLines={1}>
                {row.player.username}
              </Text>
              <View style={[styles.step, { height: heights[row.rank] ?? 90, backgroundColor: steps[row.rank] ?? colors.white }]}>
                <View style={styles.place}>
                  <Text style={styles.placeText} accessibilityLabel={t('Place {0}', row.rank)}>
                    {row.rank}
                  </Text>
                </View>
                <Text style={styles.stepScore}>{row.score}</Text>
              </View>
            </Animated.View>
          ))}
        </View>
        <Display style={styles.rankingTitle}>{t('Full ranking')}</Display>
        <View style={styles.ranking} accessibilityLabel={t('Ranking')}>
          {ranking.map((row) => (
            <View key={row.userId} style={[styles.rankingRow, row.userId === state.me && styles.rankingMe]}>
              <View style={styles.rank}>
                <Text style={styles.rankText}>{row.rank}</Text>
              </View>
              <Avatar id={row.player.avatar} size="sm" />
              <View style={styles.rowName}>
                <Text style={styles.rowUser}>{nameWithTitle(row.player.username, row.player.title)}</Text>
                <Text style={styles.rankingSub}>
                  {t('{0} correct', row.correct)}
                  {row.unlocks.length > 0 ? ` · ${t('unlocked {0}', row.unlocks.map((award) => `${award.icon} ${localize(award.name)}`).join(', '))}` : ''}
                </Text>
              </View>
              <Text style={styles.score}>{row.score}</Text>
            </View>
          ))}
        </View>
        {mine && <UnlockCelebration unlocks={mine.unlocks} />}
        {isGuest(state) && (
          <View style={styles.offer}>
            <Body>{t('Liked it? With an account you keep your results, badges and streak.')}</Body>
            <LinkButton label={t('Sign in or create an account')} onPress={() => openSignIn('signIn', '/quizzes')} />
          </View>
        )}
      </Block>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 14 },
  offer: { gap: 6 },
  ask: { gap: 18 },
  askHead: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  askMeta: { flex: 1, gap: 7, alignItems: 'flex-start' },
  counter: { overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: night.raised, fontFamily: fonts.bodyHeavy, fontSize: 14, color: night.text },
  eyebrow: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: night.soft },
  ring: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  ringArt: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  ringText: { fontFamily: fonts.display, fontSize: 44, letterSpacing: -2, color: night.text, fontVariant: ['tabular-nums'] },
  questionBlock: { gap: 18 },
  question: { fontSize: 29, lineHeight: 32, letterSpacing: -1.1, color: night.text },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { flexGrow: 1, flexBasis: '46%', minHeight: 112, alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 30, borderWidth: 5, borderColor: 'transparent' },
  optionOn: { borderColor: colors.white },
  optionDim: { opacity: 0.42 },
  optionPressed: { transform: [{ scale: 0.97 }] },
  optionText: { fontFamily: fonts.display, fontSize: 20, lineHeight: 23, letterSpacing: -0.5, textAlign: 'center', color: colors.ink },
  optionTextLong: { fontSize: 16, lineHeight: 19 },
  optionMark: { position: 'absolute', left: 6, top: 6, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  optionMarkText: { fontFamily: fonts.bodyBlack, fontSize: 15, color: colors.white },
  reveal: { gap: 10, padding: 16 },
  verdict: { fontFamily: fonts.bodyBlack, fontSize: 16, color: colors.ink },
  answerTitle: { fontSize: 24, lineHeight: 27 },
  tracker: { gap: 12, padding: 16, borderRadius: 26, backgroundColor: night.deep },
  faces: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  check: { position: 'absolute', right: -6, bottom: -6, width: 17, height: 17, borderRadius: 9, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontFamily: fonts.bodyBlack, fontSize: 10, color: colors.ink },
  meter: { height: 10, overflow: 'hidden', borderRadius: 999, backgroundColor: night.raised },
  meterFill: { height: '100%', backgroundColor: colors.lime },
  trackerLine: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: night.text },
  standings: { padding: 18, gap: 12, borderRadius: 34, backgroundColor: night.deep },
  standingsHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  standingsTitle: { fontSize: 24, letterSpacing: -0.7, color: night.text },
  standingsList: { gap: 9 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, overflow: 'hidden', minHeight: 60, padding: 9, borderRadius: 28, borderWidth: 3, borderColor: 'transparent', backgroundColor: night.raised },
  reach: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: night.fill },
  rowMe: { borderColor: colors.yellow },
  rowOffline: { opacity: 0.55 },
  quiet: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: '#e1f1ff' },
  onNight: { color: night.text },
  rank: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.white },
  rankFirst: { backgroundColor: colors.cream },
  rankText: { fontFamily: fonts.display, fontSize: 14, color: colors.ink },
  rowName: { flex: 1, gap: 4, alignItems: 'flex-start' },
  rowUser: { fontFamily: fonts.display, fontSize: 16, color: colors.ink },
  rowScore: { alignItems: 'flex-end', gap: 2 },
  score: { fontFamily: fonts.display, fontSize: 21, color: colors.ink },
  move: { fontFamily: fonts.bodyBlack, fontSize: 11 },
  podiumRoot: { gap: 22 },
  podiumTitle: { fontSize: 40, lineHeight: 44, letterSpacing: -1.5 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 6 },
  podiumCol: { flex: 1, alignItems: 'center', gap: 6 },
  podiumName: { marginBottom: 14, fontFamily: fonts.display, fontSize: 15, color: colors.ink, maxWidth: '100%' },
  step: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 12, borderTopLeftRadius: 22, borderTopRightRadius: 22, borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
  place: { position: 'absolute', top: -16, width: 32, height: 32, borderRadius: 16, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  placeText: { fontFamily: fonts.display, fontSize: 15, color: colors.ink },
  stepScore: { fontFamily: fonts.display, fontSize: 18, color: colors.ink },
  rankingTitle: { fontSize: 22, marginTop: 8 },
  ranking: { gap: 8 },
  rankingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, backgroundColor: colors.panel },
  rankingMe: { backgroundColor: colors.cream },
  rankingSub: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.blue },
  podiumActions: { gap: 10 },
  center: { textAlign: 'center' },
});
