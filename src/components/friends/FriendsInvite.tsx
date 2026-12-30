import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { AvatarId } from '@/contracts';
import { t } from '@/lib/translate';
import { ISLAND_BOX, Island } from '@/ui/islands/Island';
import { Body, Button, Display, RingedAvatar } from '@/ui/kit';
import { colors, type IslandKey } from '@/ui/theme';

const WIDTH = 350;
const HEIGHT = 214;
const SCALE = 0.78;
/** Three players on three islands: where each island's middle is. */
const STOPS: readonly { island: IslandKey; avatar: AvatarId; x: number; y: number }[] = [
  { island: 'Technology', avatar: 'owl', x: 58, y: 118 },
  { island: 'Books', avatar: 'fox', x: 175, y: 160 },
  { island: 'Music', avatar: 'penguin', x: 292, y: 118 },
];
const FACE = 46;

/** Friends before signing in: what it is for, and the way in. */
export function FriendsInvite({ signedIn, onSignUp, onSignIn }: { /** Signed in, but without a finished profile. */ signedIn: boolean; onSignUp: () => void; onSignIn: () => void }) {
  const zoom = Math.min(useWindowDimensions().width - 40, 460) / WIDTH;
  const scale = SCALE * zoom;
  return (
    <View style={styles.root}>
      <View style={{ width: WIDTH * zoom, height: HEIGHT * zoom, alignSelf: 'center' }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={WIDTH * zoom} height={HEIGHT * zoom} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={styles.abs}>
          <Path d="M58 130C80 176 130 184 175 176S270 160 292 130" fill="none" stroke={colors.white} strokeWidth={4} strokeLinecap="round" strokeDasharray={[0.1, 11]} />
        </Svg>
        {STOPS.map(({ island, avatar, x, y }) => (
          <View key={island}>
            <View style={[styles.abs, { left: x * zoom - ISLAND_BOX.left * scale, top: y * zoom - ISLAND_BOX.top * scale }]}>
              <Island category={island} scale={scale} />
            </View>
            <View style={[styles.abs, { left: x * zoom - FACE / 2 - 3, top: (y - 62) * zoom - FACE }]}>
              <RingedAvatar id={avatar} size={FACE} />
            </View>
          </View>
        ))}
      </View>
      <View style={styles.words}>
        <Display style={styles.title}>{t('The same five questions. Who knows more?')}</Display>
        <Body style={styles.text}>{t('See which island your Friends are on, and compare scores at the end of the day.')}</Body>
      </View>
      <View style={styles.actions}>
        {signedIn ? (
          <Button size="lg" icon="arrow" label={t('Finish your profile')} onPress={onSignIn} />
        ) : (
          <>
            <Button size="lg" icon="arrow" label={t('Create an account')} onPress={onSignUp} testID="friends-sign-up" />
            <Button size="lg" tone="white" label={t('Sign in')} onPress={onSignIn} testID="friends-sign-in" />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 26 },
  abs: { position: 'absolute' },
  words: { gap: 10 },
  title: { fontSize: 28, lineHeight: 32, letterSpacing: -1 },
  text: { fontSize: 17, lineHeight: 25 },
  actions: { gap: 10 },
});
