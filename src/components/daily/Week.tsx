import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { STREAK_REPAIR_DAYS, countsForStreak } from '@/shared';
import { DAILY_FIVE_SINCE, DAILY_QUESTION_COUNT } from '@/contracts';
import { useDailyQuestions } from '@/lib/dailyContent';
import { answersOf, completeDays, isComplete, type DailyHistory } from '@/lib/dailyHistory';
import { localDateKey } from '@/lib/knowledge';
import { useProgress } from '@/lib/progress';
import { Block, Body, CategoryChip, Chip, Display, Icon, Kicker, PressBlock } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import { LOCALE, t, turkishCaps } from '@/lib/translate';

const LIBRARY_DAYS = 6;

function shiftDate(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

const todayDate = (key: string) => new Date(`${key}T12:00:00`);

/** The local date on which a day's last answer was given. */
const finishedOn = (history: DailyHistory, key: string) => answersOf(history, key).map(({ play }) => play.playedOn).sort().at(-1) ?? '';

/** A day counts once all its questions are answered, on the day the last one was. */
const counts = (history: DailyHistory, key: string) => isComplete(history, key) && countsForStreak({ dailyDate: key, playedOn: finishedOn(history, key) });

/** The last five days: played (✓), missed (dashed) or today (web .knowledge-week). */
export function WeekStrip() {
  const { history, today, streak } = useProgress();
  const base = todayDate(today);
  const days = [-4, -3, -2, -1, 0].map((offset) => {
    const date = shiftDate(base, offset);
    const key = localDateKey(date);
    return { key, label: new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(date), day: date.getDate(), done: counts(history, key), missed: offset < 0 && !counts(history, key), isToday: offset === 0 };
  });
  const answered = completeDays(history).length;
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Kicker>{t('Build a daily ritual')}</Kicker>
        <Display style={styles.title}>{t('Your week')}</Display>
        <Body style={styles.lead}>
          {answered === 1 ? t('{0} discovery completed · best streak {1}', answered, streak.best) : t('{0} discoveries completed · best streak {1}', answered, streak.best)}
        </Body>
      </View>
      <View style={styles.week}>
        {days.map((day) => (
          <View key={day.key} style={styles.dayOuter} accessible accessibilityLabel={`${day.label} ${day.day}: ${day.done ? 'played' : day.missed ? 'missed' : 'today'}`}>
            <View style={[styles.day, day.isToday && styles.dayToday, day.done && styles.dayDone, day.missed && styles.dayMissed]}>
              <Text style={[styles.dayLabel, day.isToday && !day.done && styles.onInk]}>{turkishCaps(day.label)}</Text>
              {day.done ? <Icon name="check" size={24} strokeWidth={2.6} /> : <Text style={[styles.dayNumber, day.missed && styles.dayStruck, day.isToday && styles.onInk]}>{day.day}</Text>}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Past days to catch up on (web .knowledge-library); each opens that day's Daily. */
export function LibraryList() {
  const { history, today } = useProgress();
  const base = todayDate(today);
  const shortDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', month: 'short', day: 'numeric' });
  const keys = Array.from({ length: LIBRARY_DAYS }, (_, index) => localDateKey(shiftDate(base, -(index + 1))));
  const questions = useDailyQuestions(keys);
  const days = keys.map((key, index) => {
    const date = shiftDate(base, -(index + 1));
    const item = questions[key];
    const answers = answersOf(history, key);
    const done = isComplete(history, key);
    const tooLate = !done && !countsForStreak({ dailyDate: key, playedOn: today });
    return {
      date,
      key,
      item,
      done,
      answered: answers.length,
      score: answers.filter(({ play }) => play.correct).length,
      total: history.sizes?.[key] ?? (key >= DAILY_FIVE_SINCE ? DAILY_QUESTION_COUNT : 1),
      onTime: !done || finishedOn(history, key) <= key,
      tooLate,
    };
  });
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Kicker color={colors.sky}>{t('Missed one?')}</Kicker>
        <Display style={styles.title}>{t('Library')}</Display>
        <Body style={styles.lead}>{t('Play a missed day within {0} days to keep your streak.', STREAK_REPAIR_DAYS)}</Body>
      </View>
      <View style={styles.cards}>
        {days.map(({ date, key, item, done, answered, score, total, onTime, tooLate }) => (
          <PressBlock key={key} radius={24} color={tooLate ? colors.shallow : colors.white} onPress={() => router.push(`/day/${key}`)} accessibilityRole="link" style={styles.card}>
            <View style={styles.cardMeta}>
              {item ? <CategoryChip category={item.category} /> : <Chip label="···" color={colors.panel} />}
              <Text style={styles.cardDate}>{shortDate.format(date)}</Text>
            </View>
            <Display style={styles.cardTitle}>{item?.eyebrow ?? t('Loading…')}</Display>
            <View style={[styles.status, done ? (score * 2 >= total ? styles.statusRight : styles.statusWrong) : tooLate ? styles.statusLate : null]}>
              <Text style={styles.statusText}>
                {done
                  ? `${total > 1 ? t('✓ {0} of {1} right', score, total) : score ? t('✓ Got it') : t('× Missed it')}${onTime ? '' : t(' · caught up')}`
                  : answered > 0
                    ? t('{0} of {1} answered · keep going', answered, total)
                    : tooLate
                      ? t('Play late · no streak')
                      : t('Play this one')}{' '}
                →
              </Text>
            </View>
          </PressBlock>
        ))}
      </View>
    </View>
  );
}

/** A compact streak card for the top of the Library tab. */
export function StreakCard() {
  const { streak } = useProgress();
  return (
    <Block color={streak.current > 0 ? colors.cream : colors.white} style={styles.streakCard}>
      <Text style={styles.streakFlame}>🔥</Text>
      <View style={styles.streakBody}>
        <Display style={styles.streakNumber}>{t('{0}-day streak', streak.current)}</Display>
        <Body style={styles.lead}>{t('Best so far: {0}. Catch up on a missed day below to keep it alive.', streak.best)}</Body>
      </View>
    </Block>
  );
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  head: { gap: 10, alignItems: 'flex-start' },
  title: { fontSize: 36, lineHeight: 40, letterSpacing: -1.4 },
  lead: { fontSize: 14, lineHeight: 20, color: colors.muted },
  week: { flexDirection: 'row', gap: 8 },
  // Opaque sea under every tile: iOS drops the fill of a dashed-border view, so the wave ticks showed through.
  dayOuter: { flex: 1, height: 88, borderRadius: 20, backgroundColor: colors.paper },
  day: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 20, backgroundColor: colors.white },
  dayToday: { backgroundColor: colors.ink },
  dayDone: { backgroundColor: colors.lime },
  dayMissed: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.faint, backgroundColor: 'transparent' },
  onInk: { color: colors.white },
  dayLabel: { fontFamily: fonts.bodyHeavy, fontSize: 10, textTransform: 'uppercase', color: colors.ink },
  dayNumber: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: colors.ink },
  dayStruck: { textDecorationLine: 'line-through', color: colors.muted },
  cards: { gap: 12 },
  card: { gap: 12, padding: 18 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  cardDate: { fontFamily: fonts.bodyHeavy, fontSize: 12, color: colors.muted },
  cardTitle: { fontSize: 21, lineHeight: 24, letterSpacing: -0.7 },
  status: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.panel },
  statusRight: { backgroundColor: colors.correct },
  statusWrong: { backgroundColor: colors.blush },
  statusLate: { backgroundColor: 'transparent', borderWidth: 1, borderStyle: 'dashed', borderColor: colors.faint },
  statusText: { fontFamily: fonts.bodyHeavy, fontSize: 12, color: colors.ink },
  streakCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  streakFlame: { fontSize: 36 },
  streakBody: { flex: 1, gap: 4 },
  streakNumber: { fontSize: 24, letterSpacing: -0.8 },
});
