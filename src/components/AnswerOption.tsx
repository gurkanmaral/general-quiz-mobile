import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';
import { Icon } from '@/ui/kit';
import { SETTLE } from '@/ui/motion';
import { colors, fonts } from '@/ui/theme';
import { t } from '@/lib/translate';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong';

type Look = Record<OptionState, { bg: string; chip: string; mark: string; hint: string; text?: string; ring?: string }>;
const LOOK: Look = {
  idle: { bg: colors.panel, chip: colors.white, mark: colors.ink, hint: colors.muted },
  selected: { bg: colors.mint, chip: colors.ink, mark: colors.white, hint: '#35691a' },
  correct: { bg: colors.correct, chip: colors.lime, mark: colors.ink, hint: '#2f5e17' },
  wrong: { bg: colors.blush, chip: colors.coral, mark: colors.ink, hint: colors.down },
};

/** On an island's own colour: white capsules, dark green for the right answer. */
const ISLAND_LOOK: Look = {
  idle: { bg: colors.white, chip: 'rgba(31,36,33,0.08)', mark: colors.ink, hint: colors.muted },
  selected: { bg: colors.white, chip: colors.ink, mark: colors.white, hint: colors.muted, ring: colors.ink },
  correct: { bg: colors.up, chip: colors.lime, mark: colors.ink, hint: colors.white, text: colors.white },
  wrong: { bg: colors.white, chip: colors.down, mark: colors.white, hint: colors.down, text: colors.down },
};

const CHIP = 36;
const INSET = 6;
const SLOT = CHIP + INSET * 2;

/**
 * One answer choice (web .knowledge-option): a capsule with a round letter chip on its trailing
 * edge. Picking it slides the chip to the leading edge, fills it ink and swaps the letter for a
 * check, next to a small "Your pick". On an island's colour the chip is empty and stays put. Once revealed the chip turns green (✓) or coral (×).
 */
export function AnswerOption({
  index,
  label,
  state,
  picked = state === 'selected' || state === 'wrong',
  disabled,
  onPress,
  onIsland = false,
  faces,
}: {
  index: number;
  label: string;
  state: OptionState;
  /** This is the player's choice (keeps the chip on the leading edge once the answer is revealed). */
  picked?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** Sits on an island's colour instead of a white panel. */
  onIsland?: boolean;
  /** Who chose this option, once revealed. */
  faces?: ReactNode;
}) {
  const look = (onIsland ? ISLAND_LOOK : LOOK)[state];
  const letter = String.fromCharCode(65 + index);
  const marked = state !== 'idle';
  const still = useReducedMotion();
  const width = useSharedValue(0);
  // On an island the chip stays where it is; only its fill and mark change.
  const slides = picked && !onIsland;
  const slide = useSharedValue(slides ? 1 : 0);
  const mark = useSharedValue(marked ? 1 : 0);
  const press = useSharedValue(0);

  useEffect(() => {
    slide.value = still ? (slides ? 1 : 0) : withTiming(slides ? 1 : 0, { duration: 260, easing: SETTLE });
  }, [slide, slides, still]);
  useEffect(() => {
    mark.value = still ? (marked ? 1 : 0) : marked ? withDelay(120, withTiming(1, { duration: 200, easing: SETTLE })) : withTiming(0, { duration: 150 });
  }, [mark, marked, still]);

  const chipStyle = useAnimatedStyle(() => ({
    // Anchored on the trailing edge; hidden for the one frame before a picked row knows its width.
    opacity: width.value === 0 && slide.value > 0 ? 0 : 1,
    transform: [{ translateX: -Math.max(0, width.value - SLOT) * slide.value }, { scale: 1 - 0.08 * press.value }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    paddingLeft: 20 + (SLOT - 16) * slide.value,
    paddingRight: SLOT - (SLOT - 16) * slide.value,
  }));
  const letterStyle = useAnimatedStyle(() => ({ opacity: 1 - mark.value }));
  const markStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, mark.value * 2), transform: [{ scale: 0.3 + 0.7 * mark.value }] }));

  return (
    <Pressable
      onPress={
        onPress &&
        (() => {
          haptics.select();
          onPress();
        })
      }
      onPressIn={() => {
        press.value = withTiming(1, { duration: 90 });
      }}
      onPressOut={() => {
        press.value = withTiming(0, { duration: 200, easing: SETTLE });
      }}
      onLayout={(event) => {
        width.value = event.nativeEvent.layout.width;
      }}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={`${letter}. ${label}${state === 'correct' ? t(', correct answer') : state === 'wrong' ? t(', your answer, wrong') : ''}`}
      accessibilityState={{ disabled, checked: state === 'selected' || state === 'wrong' }}
      style={[styles.capsule, onIsland && styles.capsuleIsland, { backgroundColor: look.bg }, look.ring ? { borderColor: look.ring } : null]}
    >
      <Animated.View style={[styles.row, textStyle]}>
        <Text style={[styles.text, onIsland && styles.textIsland, marked && styles.textMarked, look.text ? { color: look.text } : null]}>{label}</Text>
        {faces}
        {picked && !faces && !(onIsland && state === 'selected') && <Text style={[styles.hint, { color: look.hint }]}>{t('Your pick')}</Text>}
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.chip, { backgroundColor: look.chip }, chipStyle]}>
        {!onIsland && <Animated.Text style={[styles.letter, letterStyle]}>{letter}</Animated.Text>}
        <Animated.View style={[styles.mark, markStyle]}>
          <Icon name={state === 'wrong' ? 'close' : 'check'} size={18} color={look.mark} strokeWidth={2.6} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  capsule: { minHeight: 48, borderRadius: 24, justifyContent: 'center' },
  capsuleIsland: { minHeight: 58, borderRadius: 29, borderWidth: 3, borderColor: 'transparent' },
  textIsland: { fontSize: 16.5, lineHeight: 21, fontFamily: fonts.bodyHeavy },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  text: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.ink },
  textMarked: { fontFamily: fonts.bodyHeavy },
  hint: { fontFamily: fonts.bodyHeavy, fontSize: 12, lineHeight: 16 },
  chip: { position: 'absolute', right: INSET, top: '50%', marginTop: -CHIP / 2, width: CHIP, height: CHIP, borderRadius: CHIP / 2, alignItems: 'center', justifyContent: 'center' },
  letter: { fontFamily: fonts.bodyBlack, fontSize: 14, color: colors.ink },
  mark: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
