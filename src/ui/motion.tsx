import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming, type EasingFunction, type EasingFunctionFactory, type SharedValue } from 'react-native-reanimated';

/** How things arrive: quick, then settling without a bounce. */
export const SETTLE = Easing.bezier(0.22, 1, 0.36, 1);
const IN_OUT = Easing.inOut(Easing.quad);

/** 0 → 1 once after `delay`; already 1 when the player asked for reduced motion. */
export function useEnter(delay = 0, duration = 350, easing: EasingFunction | EasingFunctionFactory = SETTLE): SharedValue<number> {
  const still = useReducedMotion();
  const value = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    value.value = withDelay(delay, withTiming(1, { duration, easing }));
  }, [value, still, delay, duration, easing]);
  return value;
}

/** 0 ↔ 1 for ever (ambient motion); stays at 0 with reduced motion. */
export function useLoop(duration: number, { delay = 0, alternate = true, linear = false }: { delay?: number; alternate?: boolean; linear?: boolean } = {}): SharedValue<number> {
  const still = useReducedMotion();
  const value = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    value.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: linear ? Easing.linear : IN_OUT }), -1, alternate));
  }, [value, still, delay, duration, alternate, linear]);
  return value;
}

/** Content that rises into place (the sheet's meta, question, options and button, one after another). */
export function Rise({ children, delay = 0, distance = 8, style }: { children: ReactNode; delay?: number; distance?: number; style?: StyleProp<ViewStyle> }) {
  const enter = useEnter(delay, 260);
  const animated = useAnimatedStyle(() => ({ opacity: Math.min(1, enter.value * 1.6), transform: [{ translateY: (1 - enter.value) * distance }] }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
