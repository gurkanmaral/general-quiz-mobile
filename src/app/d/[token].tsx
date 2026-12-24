import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polygon } from 'react-native-svg';
import { useAccount } from '@/lib/account';
import { ApiProblemError, acceptDuel, fetchDuelPreview } from '@/lib/api';
import { localize, t } from '@/lib/translate';
import { useLinkPreview } from '@/lib/useLinkPreview';
import { BackBar, Screen } from '@/ui/Screen';
import { Body, Button, Display, ErrorText, LinkButton, Note, RingedAvatar, Skeleton } from '@/ui/kit';
import { Rise } from '@/ui/motion';
import { colors, fonts } from '@/ui/theme';

const CORAL = '#ff8a7a';
const TOP = 300;
const SLANT = 56;

/** kno://d/<token>: a Duel sent as a link. Them on top with the score to beat, you below. */
export default function ChallengeScreen() {
  const { token = '' } = useLocalSearchParams<{ token: string }>();
  const { ready, requireSignIn } = useAccount();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { state, reload } = useLinkPreview(fetchDuelPreview, token);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const home = () => router.replace('/');
  const take = async () => {
    if (!requireSignIn(`/d/${token}`)) return;
    setBusy(true);
    setError(null);
    try {
      const { id } = await acceptDuel(token);
      router.replace(`/duel/${id}` as Href);
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiProblemError && caught.code === 'duels.taken') reload();
      else setError(t("Couldn't start the Duel. Try again."));
    }
  };
  if (state.status !== 'ready') {
    return (
      <Screen header={<BackBar title={t('Duels')} onBack={home} />}>
        {state.status === 'loading' ? (
          <Skeleton count={1} height={420} />
        ) : (
          <Note tone="error" action={state.gone ? undefined : { label: t('Try again'), onPress: reload }}>
            {state.gone ? t('This Duel doesn’t exist anymore.') : t("Couldn't open the link. Check your connection.")}
          </Note>
        )}
      </Screen>
    );
  }
  const duel = state.data;
  const name = duel.challenger.username;
  // With every answer right the best left to do is to level the score.
  const goal = duel.score === null ? null : Math.min(duel.total, duel.score + 1);
  const lost = duel.taken && !duel.duelId;
  return (
    <View style={styles.root}>
      {/* The coral of the top half reaches behind the status bar. */}
      <View style={[styles.behind, { height: insets.top + 64 }]} />
      <Screen bare ground="transparent" header={<BackBar onBack={home} />} contentStyle={styles.content}>
        <View style={{ height: TOP + SLANT }}>
          <Svg width={width} height={TOP + SLANT} style={StyleSheet.absoluteFill}>
            <Polygon points={`0,0 ${width},0 ${width},${TOP - SLANT / 2} 0,${TOP + SLANT / 2}`} fill={CORAL} />
          </Svg>
          <View style={styles.them}>
            <View style={styles.themText}>
              <Text style={styles.themName} numberOfLines={2}>
                {name}
              </Text>
              {duel.score !== null && (
                <Text style={styles.themScore} allowFontScaling={false}>
                  {duel.score}
                  <Text style={styles.themTotal}>/{duel.total}</Text>
                </Text>
              )}
            </View>
            <Rise distance={24}>
              <View style={styles.themAvatar}>
                <RingedAvatar id={duel.challenger.avatar} size={132} width={6} />
              </View>
            </Rise>
          </View>
          <View style={[styles.badge, { left: width / 2 - 46 }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Text style={styles.badgeText} allowFontScaling={false}>
              {t('vs')}
            </Text>
          </View>
        </View>
        <View style={styles.you}>
          <Display style={styles.goal} accessibilityRole="header">
            {lost ? t('This Duel is taken.') : goal === null ? t('{0} challenges you to a Duel', name) : goal > (duel.score ?? 0) ? t('Get {0} and you win.', goal) : t('Get all {0} to draw.', goal)}
          </Display>
          <Body style={styles.white}>{lost ? t('Someone else took this Duel first. Ask {0} for a new link.', name) : `${localize(duel.quiz.title)} · ${t('You get the same {0} questions. Play whenever you like.', duel.total)}`}</Body>
          {error && (
            <View style={styles.error}>
              <ErrorText>{error}</ErrorText>
            </View>
          )}
          {duel.duelId ? (
            <Button size="lg" tone="white" label={t('Open the Duel')} onPress={() => router.replace(`/duel/${duel.duelId}` as Href)} />
          ) : (
            !duel.taken && <Button size="lg" tone="white" label={ready ? t('Take the Duel') : t('Sign in and take the Duel')} busy={busy} onPress={() => void take()} testID="take-duel" />
          )}
          <LinkButton label={t('Today’s questions first')} color={colors.white} onPress={home} />
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.blue },
  behind: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: CORAL },
  content: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
  them: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: TOP - 60, paddingHorizontal: 24 },
  themText: { flex: 1 },
  themName: { fontFamily: fonts.display, fontSize: 21, letterSpacing: -0.5, color: colors.ink },
  themScore: { fontFamily: fonts.display, fontSize: 108, lineHeight: 116, letterSpacing: -8, color: colors.ink },
  themTotal: { fontSize: 44, letterSpacing: -2 },
  themAvatar: { transform: [{ rotate: '5deg' }] },
  badge: { position: 'absolute', top: TOP - 46, width: 92, height: 92, borderRadius: 46, borderWidth: 6, borderColor: colors.white, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  badgeText: { fontFamily: fonts.display, fontSize: 33, letterSpacing: -1.5, color: colors.ink },
  you: { gap: 16, paddingHorizontal: 24, paddingTop: 34 },
  goal: { fontSize: 40, lineHeight: 43, letterSpacing: -1.7, color: colors.white },
  white: { fontSize: 16, lineHeight: 23, color: colors.white },
  error: { padding: 12, borderRadius: 16, backgroundColor: colors.white },
});
