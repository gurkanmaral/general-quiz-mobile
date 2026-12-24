import { router, type Href } from 'expo-router';
import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { StyleSheet, Text, View, type HostInstance } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MIXED_QUIZ_SLUG, type FriendsBoardRow } from '@/contracts';
import { createDuel } from '@/lib/api';
import { duelError } from '@/lib/duels';
import { sharePicture, webHome } from '@/lib/share';
import { t } from '@/lib/translate';
import { DayRoute, type RouteStop } from '@/ui/islands/DayRoute';
import { BigScore, Body, Button, Display, ErrorText, LinkButton, RingedAvatar } from '@/ui/kit';
import { LogoMark } from '@/ui/Screen';
import { colors, fonts, shadows } from '@/ui/theme';

const SHOWN_FRIENDS = 4;
const SEA = '#a8d8ff';

type Standing = { headline: string; /** Who a Duel would settle it with. */ rival: FriendsBoardRow | null; level: boolean };

/** How the day compares with Friends who have finished it. */
function standingOf(friends: readonly FriendsBoardRow[], score: number): Standing | null {
  if (friends.length === 0) return null;
  const done = friends.filter((row) => row.today).sort((a, b) => b.today!.score - a.today!.score);
  const best = done[0];
  if (!best) return { headline: t('You’re the first one home.'), rival: null, level: false };
  const name = best.player.username;
  if (best.today!.score > score) return { headline: t('{0} is {1} ahead of you.', name, best.today!.score - score), rival: best, level: false };
  if (best.today!.score === score) return { headline: t('You’re level with {0}.', name), rival: best, level: true };
  return { headline: t('You’re ahead of your Friends.'), rival: best, level: false };
}

function DuelRival({ rival, level }: { rival: FriendsBoardRow; level: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const start = async () => {
    setBusy(true);
    setError(null);
    try {
      const { id } = await createDuel({ friendId: rival.player.id, quizSlug: MIXED_QUIZ_SLUG });
      router.push(`/duel/${id}` as Href);
    } catch (caught) {
      setError(duelError(caught));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button tone="white" label={level ? t('Break the tie in a Duel') : t('Duel with {0}', rival.player.username)} busy={busy} onPress={() => void start()} />
      {error && <ErrorText>{error}</ErrorText>}
    </>
  );
}

type Day = { score: number; total: number; streak: number; dateLabel: string; stops: readonly RouteStop[] };

/** What people get when the day is shared: the postcard, 4:5. Kept off screen until it is captured. */
function PostcardPicture({ score, total, streak, dateLabel, stops, view }: Day & { view: RefObject<HostInstance | null> }) {
  return (
    <View style={styles.offscreen} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View ref={view} collapsable={false} style={styles.picture}>
        <View style={styles.pictureCard}>
          <View style={{ backgroundColor: SEA }}>
            <DayRoute layout="picture" width={PICTURE_CARD} stops={stops} label="" still />
          </View>
          <View style={styles.pictureText}>
            <BigScore score={score} total={total} size={74} />
            <View style={styles.pictureSide}>
              <Text style={styles.pictureDate} allowFontScaling={false}>
                {dateLabel}
              </Text>
              {streak > 0 && (
                <Text style={styles.pictureDate} allowFontScaling={false}>
                  {t('🔥 {0}-day streak', streak)}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.pictureFoot}>
            <Text style={styles.pictureBrand} allowFontScaling={false}>
              KNO<Text style={{ color: colors.blue }}>.</Text>
            </Text>
            <Text style={styles.pictureHost} allowFontScaling={false}>
              {webHome.replace(/^https?:\/\//, '')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/** A finished day as a postcard of its route, with how Friends did under it. */
export function DaySummary({ score, total, streak, dateLabel, stops, missed, rows, isToday, steps, width, onShareText, shareFailed, onSignIn, signedIn }: Day & {
  /** Islands whose question went wrong, by name. */
  missed: readonly string[];
  /** Everyone on the Friends board, the player included; empty without Friends or on an earlier day. */
  rows: readonly FriendsBoardRow[];
  isToday: boolean;
  /** The day's questions as chips; each opens its story. */
  steps: ReactNode;
  width: number;
  onShareText: () => void;
  shareFailed: boolean;
  /** Offers sign-in while signed out. */
  onSignIn: (() => void) | null;
  signedIn: boolean;
}) {
  const picture = useRef<HostInstance>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const friends = rows.filter((row) => !row.me);
  const standing = standingOf(friends, score);
  const ordered = [...rows].sort((a, b) => (b.today?.score ?? -1) - (a.today?.score ?? -1));
  const mine = ordered.findIndex((row) => row.me);
  // The player's own row always shows, even below the fold.
  const shown = ordered.filter((_, index) => index < SHOWN_FRIENDS || index === mine);
  const share = async () => {
    setState('busy');
    setState((await sharePicture(picture.current)) ? 'idle' : 'failed');
  };
  return (
    <View style={styles.root}>
      <PostcardPicture score={score} total={total} streak={streak} dateLabel={dateLabel} stops={stops} view={picture} />
      <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.card}>
        <View style={styles.sea}>
          <DayRoute layout="card" width={width} stops={stops} label={t('The day’s route: {0} of {1} islands right.', score, total)} />
        </View>
        <View style={styles.text}>
          <View accessible accessibilityRole="header" accessibilityLabel={isToday ? t('Today: {0} of {1} right.', score, total) : t('{0} of {1} right.', score, total)}>
            <BigScore score={score} total={total} size={70} />
          </View>
          <View style={styles.side}>
            <Text style={styles.date}>{dateLabel}</Text>
            <Text style={styles.missed}>{missed.length === 0 ? t('Every island right') : missed.length === 1 ? t('Slipped on {0}', missed[0]!) : t('Slipped on {0} islands', missed.length)}</Text>
            {streak > 0 && <Text style={styles.date}>{t('🔥 {0}-day streak', streak)}</Text>}
          </View>
          <LogoMark size={44} />
        </View>
      </Animated.View>
      <Display style={styles.headline}>{standing?.headline ?? (score === total ? t('A perfect day') : t('Today’s route is done.'))}</Display>
      {standing && (
        <View style={styles.friends} accessibilityLabel={t('Friends today')}>
          {shown.map((row) => (
            <View key={row.player.id} style={styles.friend}>
              <RingedAvatar id={row.player.avatar} size={42} ring={row.me ? colors.blue : colors.white} />
              <Text style={styles.friendName} numberOfLines={1}>
                {row.me ? t('You') : row.player.username}
              </Text>
              <Text style={styles.friendScore}>{row.me ? `${score}/${total}` : row.today ? `${row.today.score}/${row.today.total}` : (row.answeredToday ?? 0) > 0 ? t('On the way') : t('Not yet')}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={styles.actions}>
        <Button size="lg" icon="share" label={state === 'failed' ? t("Couldn't make the picture") : t('Share your result')} busy={state === 'busy'} onPress={() => void share()} testID="share-picture" />
        <Button tone="white" label={shareFailed ? t('Share failed') : t('Share as text')} onPress={onShareText} />
        {standing?.rival && <DuelRival rival={standing.rival} level={standing.level} />}
      </View>
      <View style={styles.stories}>
        <Body style={styles.storiesText}>{t('Tap an island to read its story again.')}</Body>
        {steps}
      </View>
      {onSignIn && (
        <View style={styles.signIn}>
          <Body>{t('Keep your streak on every device.')}</Body>
          <LinkButton label={t('Sign in to save it')} onPress={onSignIn} />
        </View>
      )}
      {signedIn && friends.length === 0 && isToday && <LinkButton label={t('Add a Friend and compare your days.')} onPress={() => router.navigate('/friends')} />}
    </View>
  );
}

const PICTURE_CARD = 327;

const styles = StyleSheet.create({
  root: { gap: 18 },
  card: { borderRadius: 32, backgroundColor: colors.white, ...shadows.md },
  sea: { overflow: 'hidden', borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: SEA },
  text: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  side: { flex: 1, gap: 1 },
  date: { fontFamily: fonts.bodyHeavy, fontSize: 14, lineHeight: 19, color: colors.ink },
  missed: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.muted },
  headline: { fontSize: 28, lineHeight: 31, letterSpacing: -1.1 },
  friends: { gap: 10 },
  friend: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  friendName: { flex: 1, fontFamily: fonts.bodyHeavy, fontSize: 17, color: colors.ink },
  friendScore: { fontFamily: fonts.display, fontSize: 21, letterSpacing: -0.6, color: colors.ink },
  actions: { gap: 10 },
  stories: { gap: 10 },
  storiesText: { fontSize: 14, fontFamily: fonts.bodyBold },
  signIn: { gap: 4 },
  offscreen: { position: 'absolute', left: -2000, top: 0 },
  picture: { width: 360, height: 450, padding: 16.5, backgroundColor: colors.paper },
  pictureCard: { flex: 1, overflow: 'hidden', borderRadius: 21, backgroundColor: colors.white },
  pictureText: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, marginTop: 4 },
  pictureSide: { alignItems: 'flex-end', gap: 2 },
  pictureDate: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.ink },
  pictureFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 },
  pictureBrand: { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.8, color: colors.ink },
  pictureHost: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.muted },
});
