import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useAccount } from '@/lib/account';
import { readDailyCache } from '@/lib/dailyContent';
import { useProgress } from '@/lib/progress';
import { AppHeader, BackBar, Screen } from '@/ui/Screen';
import { Body, Button, Display, Icon, Label, PressBlock } from '@/ui/kit';
import { Archipelago, mapHeight } from '@/ui/islands/Archipelago';
import { useEnter } from '@/ui/motion';
import { colors, fonts, islandFor, type IslandKey } from '@/ui/theme';
import { DailyView } from './DailyView';
import { WeekStrip } from './Week';
import { ReminderOffer } from '@/components/ReminderCard';
import { LOCALE, t, tx } from '@/lib/translate';

/** Room above the map for the date. */
const MAP_TOP = 10;

/** The islands the player has landed on: the categories of every Daily they answered. */
function useVisitedIslands(played: readonly string[]): ReadonlySet<IslandKey> {
  const key = played.join(',');
  return useMemo(() => {
    const cache = readDailyCache();
    const visited = new Set<IslandKey>();
    for (const date of key.split(',')) {
      const category = cache[date]?.question.category;
      if (category) visited.add(islandFor(category));
    }
    return visited;
  }, [key]);
}

/**
 * Today (the first tab) or a Library day (`/day/<date>`), map first: the archipelago stays put in
 * the top of the screen with the day's island in the middle, and the question rides in a white
 * sheet that slides up over it.
 */
export function DailyScreen({ viewKey }: { viewKey: string }) {
  const { today, reload, history } = useProgress();
  const account = useAccount();
  const isToday = viewKey === today;
  const scroll = useRef<ScrollViewInstance>(null);
  const dailyY = useRef(0);
  const [refreshes, setRefreshes] = useState(0);
  const { width } = useWindowDimensions();
  const date = new Date(`${viewKey}T12:00:00`);
  const dateLabel = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
  const dayLabel = new Intl.DateTimeFormat(LOCALE, { month: 'short', day: 'numeric' }).format(date);

  // The day's island: known at once from the cache, otherwise when the question arrives.
  const [landed, setLanded] = useState<{ day: string; island: IslandKey } | null>(() => {
    const category = readDailyCache()[viewKey]?.question.category;
    return category ? { day: viewKey, island: islandFor(category) } : null;
  });
  const island = landed?.day === viewKey ? landed.island : null;
  const onCategory = useCallback((category: string) => setLanded({ day: viewKey, island: islandFor(category) }), [viewKey]);
  const visited = useVisitedIslands(Object.keys(history.plays));

  const mapWidth = Math.min(width, 520);
  const mapArea = MAP_TOP + mapHeight(mapWidth);
  const rise = useEnter(600, 550);
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - rise.value) * 420 }] }));

  return (
    <Screen
      scrollRef={scroll}
      header={isToday ? <AppHeader /> : <BackBar title={t('From the library')} right={<Button size="sm" tone="white" icon="arrow" label={t('Back to today')} onPress={() => router.navigate('/')} />} />}
      contentStyle={styles.content}
      backdrop={
        <View style={styles.backdrop}>
          <View style={[styles.map, { top: MAP_TOP }]}>
            <Archipelago key={island ? 'map' : 'loading'} width={mapWidth} today={island} visited={visited} todayLabel={isToday ? t('Today') : dayLabel} />
          </View>
          <View style={styles.date}>
            {isToday && <Label style={styles.dateTag}>{t('Daily issue')}</Label>}
            <Display style={styles.dateText} accessibilityRole="header">
              {dateLabel}
            </Display>
          </View>
        </View>
      }
      onRefresh={isToday ? () => {
        reload();
        void account.refresh();
        setRefreshes((value) => value + 1);
      } : undefined}
    >
      <View style={{ height: mapArea }} pointerEvents="none" />
      <Animated.View style={[styles.sheet, sheetStyle]}>
        <View style={styles.grab} />
        {account.banner && isToday && (
          <View style={styles.banner}>
            <Body style={styles.bannerText}>{account.banner}</Body>
            <Pressable onPress={account.dismissBanner} accessibilityLabel={t('Dismiss')} hitSlop={10}>
              <Icon name="close" size={18} />
            </Pressable>
          </View>
        )}
        <View
          onLayout={(event) => {
            dailyY.current = event.nativeEvent.layout.y;
          }}
        >
          <DailyView key={`${viewKey}:${refreshes}`} viewKey={viewKey} onCategory={onCategory} onScrollTo={(y) => scroll.current?.scrollTo({ y: mapArea + dailyY.current + y - 12, animated: true })} />
        </View>
        {isToday && (
          <>
            <ReminderOffer />
            <WeekStrip />
            <PressBlock radius={24} color={colors.sky} flat onPress={() => router.navigate('/library')} accessibilityRole="link" style={styles.libraryLink}>
              <View style={styles.libraryBody}>
                <Label>{t('Missed one?')}</Label>
                <Display style={styles.libraryTitle}>{t('Open the Library')}</Display>
              </View>
              <Icon name="arrow" size={22} />
            </PressBlock>
          </>
        )}
        <View style={styles.footer}>
          <Display style={styles.h1}>{tx('Know one more {0} today.', <Text style={styles.em}>{t('thing')}</Text>)}</Display>
          {isToday && (
            <View style={styles.introNote}>
              <View style={styles.oneQuestion}>
                <Text style={styles.oneQuestionText}>{t('1 question')}</Text>
              </View>
              <Body style={styles.introText}>{t('One good question, one memorable story. That’s it.')}</Body>
            </View>
          )}
          <View style={styles.footerLine} />
          <Text style={styles.footerBrand}>
            KNO<Text style={styles.em}>.</Text>
          </Text>
          <Body style={styles.footerText}>{t('One good question. Every single day.')}</Body>
          <Pressable onPress={() => router.push('/privacy')} accessibilityRole="link">
            <Text style={styles.footerLink}>Privacy · Gizlilik</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0, gap: 0, flexGrow: 1 },
  backdrop: { alignItems: 'center' },
  map: { position: 'absolute' },
  date: { alignSelf: 'stretch', paddingHorizontal: 20, gap: 1 },
  dateTag: { color: colors.muted, fontSize: 10.5 },
  dateText: { fontSize: 21, lineHeight: 25, letterSpacing: -0.8 },
  sheet: { flexGrow: 1, gap: 26, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 44, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.white },
  grab: { position: 'absolute', top: 9, alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.paper },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.mint },
  bannerText: { flex: 1, fontFamily: fonts.bodyBold },
  libraryLink: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 12 },
  libraryBody: { flex: 1, gap: 4 },
  libraryTitle: { fontSize: 22, letterSpacing: -0.8 },
  footer: { gap: 8, alignItems: 'flex-start' },
  h1: { fontSize: 32, lineHeight: 35, letterSpacing: -1.3 },
  em: { color: colors.blue, fontFamily: fonts.display },
  introNote: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  oneQuestion: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.mint },
  oneQuestionText: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.ink },
  introText: { flex: 1, fontSize: 14, lineHeight: 20 },
  footerLine: { alignSelf: 'stretch', height: 2, marginVertical: 10, borderRadius: 1, backgroundColor: colors.panel },
  footerBrand: { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.9, color: colors.ink },
  footerText: { fontSize: 13 },
  footerLink: { fontFamily: fonts.bodyHeavy, fontSize: 13, textDecorationLine: 'underline', color: colors.ink },
});
