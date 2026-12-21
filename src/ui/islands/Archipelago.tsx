import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Mask, Path, Rect } from 'react-native-svg';
import { t } from '@/lib/translate';
import { useEnter, useLoop } from '@/ui/motion';
import { colors, fonts, type IslandKey } from '@/ui/theme';
import { HALO_BOX, ISLAND_BOX, Island, IslandHalo } from './Island';
import { ISLAND_ART } from './islandArt';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const DRAW = Easing.inOut(Easing.quad);

/** The map is drawn on a 390-wide sheet (the approved phone render) and scaled to the screen. */
const MAP_WIDTH = 390;
export const MAP_HEIGHT = 338;
export const mapHeight = (width: number) => Math.round((MAP_HEIGHT * width) / MAP_WIDTH);

type Slot = { x: number; y: number; s: number };
/** Today's island lands here, largest and ringed. */
const CENTRE: Slot = { x: 196, y: 166, s: 1.04 };
/** Where each island floats when it is not today's (today's own place is taken by the default centre island). */
const HOME: Record<IslandKey, Slot> = {
  Technology: CENTRE,
  Science: { x: 62, y: 74, s: 0.62 },
  Movies: { x: 326, y: 56, s: 0.62 },
  Music: { x: 52, y: 200, s: 0.6 },
  History: { x: 338, y: 196, s: 0.6 },
  Books: { x: 96, y: 280, s: 0.56 },
  World: { x: 300, y: 284, s: 0.56 },
};
/** The order islands rise in. */
const RISE_ORDER: readonly IslandKey[] = ['Science', 'Movies', 'Music', 'History', 'Technology', 'Books', 'World'];
const DEFAULT_CENTRE: IslandKey = 'Technology';
const RING = { r: 80, width: 3 };

/** The dotted route between the islands, ending at today's. */
type Point = readonly [number, number];
const ROUTE: readonly (readonly [Point, Point, Point, Point])[] = [
  [[86, 180], [112, 128], [200, 80], [286, 84]],
  [[286, 84], [330, 96], [366, 124], [358, 160]],
  [[358, 160], [330, 150], [292, 156], [262, 166]],
];
const ROUTE_PATH = `M${ROUTE[0]![0].join(' ')}${ROUTE.map((segment) => `C${segment.slice(1).map((point) => point.join(' ')).join(' ')}`).join('')}`;

/** Points evenly spaced along the route (for the boat), and the route's length. */
function measureRoute(steps: number) {
  const dense: [number, number][] = [];
  for (const [a, b, c, d] of ROUTE) {
    for (let index = 0; index <= 40; index += 1) {
      const u = index / 40;
      const v = 1 - u;
      dense.push([
        v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0],
        v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1],
      ]);
    }
  }
  const along = [0];
  for (let index = 1; index < dense.length; index += 1) {
    along.push(along[index - 1]! + Math.hypot(dense[index]![0] - dense[index - 1]![0], dense[index]![1] - dense[index - 1]![1]));
  }
  const length = along[along.length - 1]!;
  const xs: number[] = [];
  const ys: number[] = [];
  let cursor = 0;
  for (let step = 0; step <= steps; step += 1) {
    const target = (length * step) / steps;
    while (cursor < along.length - 2 && along[cursor + 1]! < target) cursor += 1;
    const span = along[cursor + 1]! - along[cursor]! || 1;
    const share = Math.min(1, Math.max(0, (target - along[cursor]!) / span));
    xs.push(dense[cursor]![0] + (dense[cursor + 1]![0] - dense[cursor]![0]) * share);
    ys.push(dense[cursor]![1] + (dense[cursor + 1]![1] - dense[cursor]![1]) * share);
  }
  return { length, xs, ys, stops: xs.map((_, index) => index / steps) };
}
const ROUTE_POINTS = measureRoute(36);

const WAVES: readonly (readonly [number, number])[] = [[210, 44], [10, 134], [176, 322], [350, 124], [232, 300]];
const CLOUDS = [
  { y: 8, s: 0.6, from: -80, to: 420, duration: 70_000, start: 0.63 },
  { y: 242, s: 0.42, from: -60, to: 420, duration: 90_000, start: 0.5 },
] as const;

/** Where every island sits when `today` takes the centre. */
function layout(today: IslandKey | null): Record<IslandKey, Slot> {
  const centre = today ?? DEFAULT_CENTRE;
  const slots = { ...HOME };
  if (centre !== DEFAULT_CENTRE) {
    slots[DEFAULT_CENTRE] = HOME[centre];
    slots[centre] = CENTRE;
  }
  return slots;
}

function Wave({ x, y, k, index }: { x: number; y: number; k: number; index: number }) {
  const drift = useLoop(7000, { delay: index * 900 });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (drift.value * 2 - 1) * 7 * k }] }));
  return (
    <Animated.View style={[styles.abs, { left: (x - 3) * k, top: (y - 9) * k }, style]}>
      <Svg width={30 * k} height={14 * k} viewBox="-3 -9 30 14">
        <Path d="M0 0q6-6 12 0t12 0" fill="none" stroke={colors.white} strokeWidth={3} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

function Cloud({ cloud, k }: { cloud: (typeof CLOUDS)[number]; k: number }) {
  const still = useReducedMotion();
  const drift = useSharedValue<number>(cloud.start);
  useEffect(() => {
    if (still) return;
    drift.value = withSequence(
      withTiming(1, { duration: cloud.duration * (1 - cloud.start), easing: Easing.linear }),
      withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: cloud.duration, easing: Easing.linear })), -1),
    );
  }, [drift, still, cloud]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (cloud.from + (cloud.to - cloud.from) * drift.value) * k }] }));
  const size = cloud.s * k;
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: 0, top: cloud.y * k, opacity: 0.92 }, style]}>
      <Svg width={104 * size} height={42 * size} viewBox="0 -6 104 46">
        <Rect x={0} y={16} width={104} height={24} rx={12} fill={colors.white} />
        <Circle cx={34} cy={20} r={17} fill={colors.white} />
        <Circle cx={62} cy={16} r={22} fill={colors.white} />
      </Svg>
    </Animated.View>
  );
}

/**
 * A position that glides to its new spot when the day's island changes (the map stays mounted
 * between a day's questions); with reduced motion it simply moves.
 */
function useGlide(left: number, top: number) {
  const still = useReducedMotion();
  const x = useSharedValue(left);
  const y = useSharedValue(top);
  useEffect(() => {
    const glide = { duration: 650, easing: Easing.out(Easing.cubic) };
    x.value = still ? left : withTiming(left, glide);
    y.value = still ? top : withTiming(top, glide);
  }, [left, top, still, x, y]);
  return useAnimatedStyle(() => ({ left: x.value, top: y.value }));
}

function Halo({ category, slot, k, order }: { category: IslandKey; slot: Slot; k: number; order: number }) {
  const pop = useEnter(order * 80 + 150);
  const breathe = useLoop(5500, { delay: order * 450 });
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 1.5),
    transform: [{ scale: (0.6 + 0.4 * pop.value) * (1 + 0.045 * breathe.value) }],
  }));
  const scale = slot.s * k;
  const at = useGlide(slot.x * k - HALO_BOX.left * scale, slot.y * k - HALO_BOX.top * scale);
  return (
    <Animated.View style={[styles.abs, at, style]}>
      <IslandHalo category={category} scale={scale} />
    </Animated.View>
  );
}

/** The antenna light: a hard blink with a soft glow that spreads and fades. */
function Beacon({ x, y, scale }: { x: number; y: number; scale: number }) {
  const still = useReducedMotion();
  const tick = useLoop(1600, { alternate: false, linear: true });
  const light = useAnimatedStyle(() => ({ opacity: still || tick.value < 0.55 ? 1 : 0.25 }));
  const glow = useAnimatedStyle(() => {
    if (still) return { opacity: 0.3, transform: [{ scale: 1 }] };
    const spread = Math.min(1, tick.value / 0.55);
    return { opacity: 0.5 * (1 - spread), transform: [{ scale: 0.5 + spread }] };
  });
  const r = 3.4 * scale;
  const halo = 7 * scale;
  return (
    <>
      <Animated.View style={[styles.abs, { left: x - halo, top: y - halo, width: halo * 2, height: halo * 2, borderRadius: halo, backgroundColor: colors.coral }, glow]} />
      <Animated.View style={[styles.abs, { left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: colors.coral }, light]} />
    </>
  );
}

function Land({ category, slot, k, order, isToday, visited, todayLabel }: { category: IslandKey; slot: Slot; k: number; order: number; isToday: boolean; visited: boolean; todayLabel: string }) {
  const pop = useEnter(order * 80 + 150);
  const bob = useLoop(3600, { delay: order * 520 });
  const popStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 1.5),
    transform: [{ translateY: (1 - pop.value) * 14 * k }, { scale: 0.6 + 0.4 * pop.value }],
  }));
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -2 * k * bob.value }] }));
  const art = ISLAND_ART[category];
  const scale = slot.s * k;
  const originX = ISLAND_BOX.left * scale;
  const originY = ISLAND_BOX.top * scale;
  const at = useGlide(slot.x * k - originX, slot.y * k - originY);
  return (
    <Animated.View style={[styles.abs, styles.land, at, { width: ISLAND_BOX.width * scale }, popStyle]}>
      <Animated.View style={bobStyle}>
        <Island category={category} scale={scale} flag={visited && !isToday} beacon={false} />
        {art.beacon && <Beacon x={originX + art.beacon[0] * scale} y={originY + art.beacon[1] * scale} scale={scale} />}
        {isToday && (
          <View style={[styles.todayRow, { top: originY + 19 * scale - 12 }]}>
            <View style={styles.today}>
              <Text style={styles.todayText} maxFontSizeMultiplier={1.2}>
                {todayLabel}
              </Text>
            </View>
          </View>
        )}
      </Animated.View>
      <Text style={[styles.name, isToday && styles.nameToday, { top: originY + (art.bottom + 12) * scale - 1 }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {t(category)}
      </Text>
    </Animated.View>
  );
}

function Ring({ k, focused }: { k: number; focused: boolean }) {
  const still = useReducedMotion();
  const enter = useEnter(850, 400);
  const pulse = useLoop(2400, { delay: 1200, alternate: false, linear: true });
  const ringStyle = useAnimatedStyle(() => ({ opacity: enter.value, transform: [{ scale: 0.8 + 0.2 * enter.value }] }));
  const pulseStyle = useAnimatedStyle(() => {
    const spread = 1 - (1 - pulse.value) * (1 - pulse.value);
    return { opacity: still || pulse.value === 0 ? 0 : 0.9 * (1 - spread), transform: [{ scale: 1 + 0.22 * spread }] };
  });
  if (!focused) return null;
  const r = RING.r * k;
  const frame = { left: CENTRE.x * k - r, top: CENTRE.y * k - r, width: r * 2, height: r * 2, borderRadius: r, borderWidth: RING.width * k };
  return (
    <>
      <Animated.View style={[styles.abs, styles.ring, frame, ringStyle]} />
      <Animated.View style={[styles.abs, styles.ring, frame, pulseStyle]} />
    </>
  );
}

function Route({ k, width, height }: { k: number; width: number; height: number }) {
  const still = useReducedMotion();
  const draw = useEnter(900, 1000, DRAW);
  const drawn = useAnimatedProps(() => ({ strokeDashoffset: ROUTE_POINTS.length * (1 - draw.value) }));
  const dots = <Path d={ROUTE_PATH} fill="none" stroke={colors.white} strokeWidth={3} strokeLinecap="round" strokeDasharray={[1, 8]} mask={still ? undefined : 'url(#route-draw)'} />;
  return (
    <Svg style={styles.abs} width={width} height={height} viewBox={`0 0 ${MAP_WIDTH} ${height / k}`}>
      {!still && (
        <Defs>
          <Mask id="route-draw" maskUnits="userSpaceOnUse" x={0} y={0} width={MAP_WIDTH} height={height / k}>
            <AnimatedPath d={ROUTE_PATH} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeDasharray={[ROUTE_POINTS.length, ROUTE_POINTS.length]} animatedProps={drawn} />
          </Mask>
        </Defs>
      )}
      {dots}
    </Svg>
  );
}

/** A small boat that sails the route, again and again. Moored near its end with reduced motion. */
function Boat({ k }: { k: number }) {
  const still = useReducedMotion();
  const sail = useLoop(16_000, { delay: 1900, alternate: false, linear: true });
  const rock = useLoop(1800);
  const size = 0.78 * k;
  const style = useAnimatedStyle(() => {
    const at = still ? 0.68 : sail.value;
    return {
      // Fades out where the route passes under the Movies label, so the two never overlap.
      opacity: still ? 1 : interpolate(at, [0, 0.05, 0.48, 0.51, 0.6, 0.63, 0.93, 1], [0, 1, 1, 0, 0, 1, 1, 0]),
      transform: [
        { translateX: interpolate(at, ROUTE_POINTS.stops, ROUTE_POINTS.xs) * k - 12 * size },
        { translateY: interpolate(at, ROUTE_POINTS.stops, ROUTE_POINTS.ys) * k - 16 * size - 2 * k * rock.value },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: 0, top: 0 }, style]}>
      <Svg width={24 * size} height={22 * size} viewBox="-12 -16 24 22">
        <Path d="M-10-1H10L6.5 5H-6.5Z" fill={colors.ink} />
        <Path d="M.8-15V-3H10Z" fill={colors.white} />
        <Path d="M-1-12V-3H-7.5Z" fill={colors.coral} />
      </Svg>
    </Animated.View>
  );
}

/**
 * The archipelago map: seven islands, one per category. `today` takes the centre, largest and
 * ringed, under its capsule label; `visited` islands carry a flag; a dotted route and a small boat
 * lead to today's island. Islands rise staggered on mount, then the sea keeps gently moving
 * (everything on the UI thread; with reduced motion the map is simply there).
 */
export const Archipelago = memo(function Archipelago({
  width,
  today,
  visited,
  todayLabel,
}: {
  width: number;
  /** Today's island; null while the question is still loading (no ring, no label). */
  today: IslandKey | null;
  visited?: ReadonlySet<IslandKey>;
  /** The capsule on today's island ("Today", or a date for a Library day). */
  todayLabel: string;
}) {
  const k = width / MAP_WIDTH;
  const height = mapHeight(width);
  const slots = useMemo(() => layout(today), [today]);
  const label = today ? t('Map of the seven topic islands. This question is on the {0} island.', t(today)) : t('Map of the seven topic islands.');
  return (
    <View style={{ width, height }} accessible accessibilityRole="image" accessibilityLabel={label} pointerEvents="none">
      {WAVES.map(([x, y], index) => (
        <Wave key={`${x}:${y}`} x={x} y={y} k={k} index={index} />
      ))}
      {RISE_ORDER.map((category, order) => (
        <Halo key={category} category={category} slot={slots[category]} k={k} order={order} />
      ))}
      <Ring k={k} focused={today !== null} />
      <Route k={k} width={width} height={height} />
      <Boat k={k} />
      {RISE_ORDER.map((category, order) => (
        <Land key={category} category={category} slot={slots[category]} k={k} order={order} isToday={today === category} visited={visited?.has(category) ?? false} todayLabel={todayLabel} />
      ))}
      {CLOUDS.map((cloud) => (
        <Cloud key={cloud.y} cloud={cloud} k={k} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  land: { transformOrigin: '50% 85%' },
  ring: { borderColor: colors.white },
  todayRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  today: { height: 24, paddingHorizontal: 11, borderRadius: 12, backgroundColor: colors.ink, justifyContent: 'center' },
  todayText: { fontFamily: fonts.bodyBlack, fontSize: 12, lineHeight: 15, color: colors.white },
  name: { position: 'absolute', left: -30, right: -30, textAlign: 'center', fontFamily: fonts.bodyHeavy, fontSize: 12, lineHeight: 16, color: colors.ink },
  nameToday: { fontFamily: fonts.bodyBlack, fontSize: 13 },
});
