import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';
import { Icon } from '@/ui/kit';
import { OVERSHOOT, SLIDE } from '@/ui/motion';
import { colors, fonts } from '@/ui/theme';
import { t } from '@/lib/translate';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong';

const LOOK: Record<OptionState, { bg: string; chip: string; mark: string; hint: string }> = {
  idle: { bg: colors.panel, chip: colors.white, mark: colors.ink, hint: colors.muted },
  selected: { bg: colors.mint, chip: colors.ink, mark: colors.white, hint: '#35691a' },
  correct: { bg: colors.correct, chip: colors.lime, mark: colors.ink, hint: '#2f5e17' },
  wrong: { bg: colors.blush, chip: colors.coral, mark: colors.ink, hint: colors.down },
};

const CHIP = 36;
const INSET = 6;
const SLOT = CHIP + INSET * 2;

/**
 * One answer choice (web .knowledge-option): a capsule with a round letter chip on its trailing
 * edge. Picking it slides the chip to the leading edge, fills it ink and swaps the letter for a
 * check, next to a small "Your pick". Once revealed the chip turns green (✓) or coral (×).
 */
export function AnswerOption({
  index,
  label,
  state,
  picked = state === 'selected' || state === 'wrong',
  disabled,
  onPress,
}: {
  index: number;
  label: string;
  state: OptionState;
  /** This is the player's choice (keeps the chip on the leading edge once the answer is revealed). */
  picked?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const look = LOOK[state];
  const letter = String.fromCharCode(65 + index);
  const marked = state !== 'idle';
  const still = useReducedMotion();
  const width = useSharedValue(0);
  const slide = useSharedValue(picked ? 1 : 0);
  const mark = useSharedValue(marked ? 1 : 0);
  const press = useSharedValue(0);

  useEffect(() => {
    slide.value = still ? (picked ? 1 : 0) : withTiming(picked ? 1 : 0, { duration: 400, easing: SLIDE });
  }, [slide, picked, still]);
  useEffect(() => {
    mark.value = still ? (marked ? 1 : 0) : marked ? withDelay(120, withTiming(1, { duration: 400, easing: OVERSHOOT })) : withTiming(0, { duration: 150 });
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
        press.value = withTiming(0, { duration: 400, easing: OVERSHOOT });
      }}
      onLayout={(event) => {
        width.value = event.nativeEvent.layout.width;
      }}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={`${letter}. ${label}${state === 'correct' ? t(', correct answer') : state === 'wrong' ? t(', your answer, wrong') : ''}`}
      accessibilityState={{ disabled, checked: state === 'selected' || state === 'wrong' }}
      style={[styles.capsule, { backgroundColor: look.bg }]}
    >
      <Animated.View style={[styles.row, textStyle]}>
        <Text style={[styles.text, marked && styles.textMarked]}>{label}</Text>
        {picked && <Text style={[styles.hint, { color: look.hint }]}>{t('Your pick')}</Text>}
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.chip, { backgroundColor: look.chip }, chipStyle]}>
        <Animated.Text style={[styles.letter, letterStyle]}>{letter}</Animated.Text>
        <Animated.View style={[styles.mark, markStyle]}>
          <Icon name={state === 'wrong' ? 'close' : 'check'} size={18} color={look.mark} strokeWidth={2.6} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  capsule: { minHeight: 48, borderRadius: 24, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  text: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.ink },
  textMarked: { fontFamily: fonts.bodyHeavy },
  hint: { fontFamily: fonts.bodyHeavy, fontSize: 12, lineHeight: 16 },
  chip: { position: 'absolute', right: INSET, top: '50%', marginTop: -CHIP / 2, width: CHIP, height: CHIP, borderRadius: CHIP / 2, alignItems: 'center', justifyContent: 'center' },
  letter: { fontFamily: fonts.bodyBlack, fontSize: 14, color: colors.ink },
  mark: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
