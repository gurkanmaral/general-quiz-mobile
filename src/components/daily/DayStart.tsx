import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Friend, FriendsBoardRow } from '@/contracts';
import { fetchFriends, nudgeFriend } from '@/lib/api';
import type { KnowledgeQuestion } from '@/lib/knowledge';
import { t } from '@/lib/translate';
import { DayRoute, type Traveller } from '@/ui/islands/DayRoute';
import { Avatar, BigScore, Body, Button, Display } from '@/ui/kit';
import { colors, fonts, islandFor, shadows } from '@/ui/theme';

const SHOWN_FRIENDS = 4;

/** Who has finished and who is furthest along, in a sentence or two. */
function startHeadline(friends: readonly FriendsBoardRow[]): string {
  const done = friends.filter((row) => row.today);
  const under = friends.filter((row) => !row.today && (row.answeredToday ?? 0) > 0).sort((a, b) => b.answeredToday! - a.answeredToday!);
  const parts: string[] = [];
  const [first, second] = done.map((row) => row.player.username);
  if (done.length === 1) parts.push(t('{0} has finished.', first!));
  else if (done.length === 2) parts.push(t('{0} and {1} have finished.', first!, second!));
  else if (done.length > 2) parts.push(t('{0} Friends have finished.', done.length));
  const ahead = under[0];
  if (ahead) parts.push(t('{0} is on island {1}.', ahead.player.username, ahead.answeredToday! + 1));
  return parts.length ? parts.join(' ') : t('No one has set sail yet. Go first.');
}

function progressText(row: FriendsBoardRow): string {
  if (row.today) return t('Finished');
  const answered = row.answeredToday ?? 0;
  return answered === 0 ? t('Hasn’t started yet') : t('On question {0}', answered + 1);
}

function Nudge({ today }: { today: string }) {
  const [friend, setFriend] = useState<Friend | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  useEffect(() => {
    let live = true;
    fetchFriends(today).then(
      ({ friends }) => live && setFriend(friends.find((item) => item.canNudge) ?? null),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [today]);
  if (!friend) return null;
  const send = async () => {
    setState('busy');
    try {
      await nudgeFriend(friend.id, today);
      setState('done');
    } catch {
      setState('failed');
    }
  };
  return <Button tone="sky" label={state === 'done' ? t('Nudged {0}.', friend.username) : state === 'failed' ? t("Couldn't nudge. Try again.") : t('Nudge {0}', friend.username)} busy={state === 'busy'} disabled={state === 'done'} onPress={() => void send()} />;
}

/** Today before the first answer, for players with Friends: where everyone is, and the score to beat. */
export function DayStart({ questions, rows, today, dateLabel, width, onStart }: { questions: readonly KnowledgeQuestion[]; rows: readonly FriendsBoardRow[]; today: string; dateLabel: string; width: number; onStart: () => void }) {
  const size = questions.length;
  const friends = rows.filter((row) => !row.me);
  const best = friends.reduce<FriendsBoardRow['today']>((top, row) => (row.today && (!top || row.today.score > top.score) ? row.today : top), null);
  const ordered = [...friends].sort((a, b) => (b.answeredToday ?? 0) - (a.answeredToday ?? 0) || (b.today?.score ?? 0) - (a.today?.score ?? 0));
  const travellers: Traveller[] = rows.map((row) => ({ id: row.player.id, avatar: row.player.avatar, me: row.me, stop: row.me ? 0 : Math.min(row.answeredToday ?? 0, size - 1) }));
  const firstIsland = t(questions[0]!.category);
  return (
    <View>
      <View style={styles.head}>
        <Display style={styles.title} accessibilityRole="header">
          {startHeadline(friends)}
        </Display>
        <Body style={styles.date}>{dateLabel}</Body>
      </View>
      <View style={styles.map}>
        <DayRoute
          layout="map"
          width={width}
          stops={questions.map((question, index) => ({ island: islandFor(question.category), name: index === 0 ? t('{0} · you’re here', firstIsland) : t(question.category), here: index === 0 }))}
          travellers={travellers}
          label={t('Today’s five islands and how far your Friends are. The list has the details.')}
        />
      </View>
      <View style={styles.card}>
        <View style={styles.score}>
          <Display style={styles.scoreTitle}>{best ? t('Score to beat') : t('No score to beat yet')}</Display>
          {best && <BigScore score={best.score} total={best.total} size={46} />}
        </View>
        {ordered.slice(0, SHOWN_FRIENDS).map((row) => (
          <View key={row.player.id} style={styles.friend}>
            <Avatar id={row.player.avatar} size={42} />
            <View style={styles.friendText}>
              <Text style={styles.friendName} numberOfLines={1}>
                {row.player.username}
              </Text>
              <Text style={styles.friendSub}>{progressText(row)}</Text>
            </View>
            {row.today ? (
              <Text style={styles.friendScore}>
                {row.today.score}/{row.today.total}
              </Text>
            ) : (
              <View style={styles.pips}>
                {questions.map((question, index) => (
                  <View key={question.id} style={[styles.pip, index < (row.answeredToday ?? 0) && styles.pipDone]} />
                ))}
              </View>
            )}
          </View>
        ))}
        <Button size="lg" icon="arrow" label={t('Start from the {0} island', firstIsland)} onPress={onStart} testID="day-start" />
        <Nudge today={today} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, gap: 6 },
  title: { fontSize: 30, lineHeight: 33, letterSpacing: -1.2 },
  date: { fontSize: 15, fontFamily: fonts.bodyBold },
  map: { alignItems: 'center', marginTop: 16, marginBottom: 18 },
  card: { gap: 14, marginHorizontal: 12, padding: 20, borderRadius: 32, backgroundColor: colors.white, ...shadows.md },
  score: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  scoreTitle: { flex: 1, fontSize: 20, lineHeight: 24 },
  friend: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  friendText: { flex: 1, gap: 1 },
  friendName: { fontFamily: fonts.bodyHeavy, fontSize: 16, color: colors.ink },
  friendSub: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.muted },
  friendScore: { fontFamily: fonts.display, fontSize: 23, letterSpacing: -0.7, color: colors.ink },
  pips: { flexDirection: 'row', gap: 4 },
  pip: { width: 15, height: 8, borderRadius: 4, backgroundColor: '#cfdde8' },
  pipDone: { backgroundColor: colors.blue },
});
