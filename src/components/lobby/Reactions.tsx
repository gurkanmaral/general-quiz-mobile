import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { LOBBY_COMMANDS, LOBBY_REACTIONS, type LobbyState } from '@/contracts';
import { haptics } from '@/lib/haptics';
import { t } from '@/lib/translate';
import { colors, fonts, shadows } from '@/ui/theme';
import type { Floating, Send } from './useLobby';

const RISE = 170;

function Bubble({ item, name }: { item: Floating; name: string | undefined }) {
  const still = useReducedMotion();
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: 2300 });
  }, [progress]);
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0.75 ? (1 - progress.value) * 4 : 1, transform: [{ translateY: still ? -60 : -RISE * progress.value }] }));
  return (
    <Animated.View style={[styles.bubble, { left: `${8 + ((item.key * 37) % 60)}%` }, style]}>
      <Text style={styles.emoji}>{item.emoji}</Text>
      {name && (
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
      )}
    </Animated.View>
  );
}

/** Emojis to send, and the ones on screen with who sent them. */
export function Reactions({ state, send, reactions }: { state: LobbyState; send: Send; reactions: readonly Floating[] }) {
  return (
    <View accessibilityLabel={t('Send an emoji')}>
      <View style={styles.stage} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {reactions.map((item) => (
          <Bubble key={item.key} item={item} name={state.players.find((player) => player.id === item.userId)?.username} />
        ))}
      </View>
      <View style={styles.row}>
        {LOBBY_REACTIONS.map((emoji) => (
          <Pressable
            key={emoji}
            accessibilityRole="button"
            accessibilityLabel={emoji}
            onPress={() => {
              haptics.press();
              void send(LOBBY_COMMANDS.react, { emoji });
            }}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.emoji}>{emoji}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'absolute', left: 0, right: 0, bottom: 50, height: 0, zIndex: 3 },
  bubble: { position: 'absolute', bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 170, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 22, backgroundColor: colors.white, ...shadows.md },
  name: { flexShrink: 1, fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.ink },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  button: { flex: 1, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: colors.panel },
  pressed: { transform: [{ scale: 0.9 }] },
  emoji: { fontSize: 22, lineHeight: 28 },
});
