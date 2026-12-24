import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import type { FriendsBoardRow } from '@/contracts';
import { t } from '@/lib/translate';
import { Body, LinkButton, RingedAvatar } from '@/ui/kit';
import { useLoop } from '@/ui/motion';
import { colors, fonts } from '@/ui/theme';

const SAILS = ['#ff705d', '#2147ff', '#ffd83d', '#2fc4b2', '#ebc1ff', '#ffa24c', '#8ed462'];
const SHOWN = 7;
const BOAT = 74;
/** Where the text ends and the water starts, as a share of the lane. */
const START = 0.36;
/** Water left between the leader and the finish line. */
const FINISH = 34;

/** The race in one line, from the player's side. */
export function raceHeadline(rows: readonly FriendsBoardRow[]): string {
  const me = rows.find((row) => row.me);
  const leader = rows[0];
  if (!me || !leader || leader.week.correct === 0) return t('A new race. The first right answer takes the lead.');
  if (me.rank === 1) {
    const level = rows.find((row) => !row.me && row.rank === 1);
    return level ? t('You and {0} share the lead.', level.player.username) : t('You’re in the lead.');
  }
  // The closest boat ahead is the one to catch.
  const ahead = [...rows].reverse().find((row) => row.week.correct > me.week.correct) ?? leader;
  const gap = ahead.week.correct - me.week.correct;
  return gap === 1 ? t('{0} is 1 right answer ahead of you.', ahead.player.username) : t('{0} is {1} right answers ahead of you.', ahead.player.username, gap);
}

function Boat({ row, sail, along, lane, order }: { row: FriendsBoardRow; sail: string; /** 0 at the start, 1 for the leader. */ along: number; lane: number; order: number }) {
  const still = useReducedMotion();
  const target = lane * START + Math.max(0, lane * (1 - START) - BOAT - FINISH) * along;
  const x = useSharedValue(lane * START);
  const swell = useLoop(2000, { delay: order * 350 });
  useEffect(() => {
    x.value = still ? target : withTiming(target, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [x, target, still]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: swell.value * 4 - 2 }] }));
  return (
    <Animated.View style={[styles.boat, style]}>
      <Svg width={BOAT} height={70} viewBox="0 0 74 70">
        <Path d="M40 4v44" stroke={colors.ink} strokeWidth={3} strokeLinecap="round" />
        <Path d="M44 6c16 8 22 22 22 38H44Z" fill={sail} />
        <Path d="M6 50h64c-3 11-10 17-19 17H25C15 67 9 61 6 50Z" fill={colors.ink} />
      </Svg>
      <View style={styles.sailor}>
        <RingedAvatar id={row.player.avatar} size={36} />
      </View>
    </Animated.View>
  );
}

/** This week among Friends as a boat race: the more right answers since Monday, the further along. */
export function Regatta({ rows }: { rows: readonly FriendsBoardRow[] }) {
  const [all, setAll] = useState(false);
  const [lane, setLane] = useState(0);
  const most = Math.max(5, ...rows.map((row) => row.week.correct));
  const mine = rows.findIndex((row) => row.me);
  const shown = all ? rows : rows.filter((_, index) => index < SHOWN || index === mine);
  return (
    <View style={styles.root} accessibilityLabel={t('This week')}>
      <View style={styles.water} onLayout={(event) => setLane(event.nativeEvent.layout.width)}>
        {shown.map((row, order) => (
          <View key={row.player.id} style={[styles.lane, row.me && styles.laneMe]} accessible accessibilityLabel={`${row.player.username}, ${t('{0} right', row.week.correct)}`}>
            <View style={styles.text}>
              <Text style={styles.name} numberOfLines={1}>
                {row.player.username}
              </Text>
              <Text style={styles.sub}>{t('{0} right', row.week.correct)}</Text>
              <Text style={styles.sub} numberOfLines={2}>
                {row.today ? t('Today {0}/{1}', row.today.score, row.today.total) : t('Hasn’t finished today')}
              </Text>
            </View>
            {lane > 0 && <Boat row={row} sail={SAILS[rows.indexOf(row) % SAILS.length]!} along={row.week.correct / most} lane={lane} order={order} />}
          </View>
        ))}
        <View style={styles.finish} pointerEvents="none">
          {Array.from({ length: shown.length * 8 }, (_, index) => (
            <View key={index} style={{ height: 12, backgroundColor: index % 2 ? colors.white : colors.ink }} />
          ))}
        </View>
      </View>
      <Body style={styles.note}>{t('Right answers in the daily questions since Monday.')}</Body>
      {shown.length < rows.length && <LinkButton label={t('Show all {0}', rows.length)} onPress={() => setAll(true)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 8 },
  water: { gap: 8 },
  lane: { height: 88, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.45)', justifyContent: 'center' },
  laneMe: { backgroundColor: colors.white },
  text: { position: 'absolute', left: 16, width: '31%', gap: 1 },
  name: { fontFamily: fonts.display, fontSize: 16, letterSpacing: -0.4, color: colors.ink },
  sub: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 15, color: '#3f4d58' },
  boat: { position: 'absolute', left: 0, top: 9, width: BOAT, height: 70 },
  sailor: { position: 'absolute', left: 1, top: 12 },
  finish: { position: 'absolute', right: 16, top: 0, bottom: 0, width: 11, overflow: 'hidden', borderRadius: 4 },
  note: { fontSize: 13, color: '#3f4d58' },
});
