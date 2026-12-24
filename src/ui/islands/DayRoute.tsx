import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { AvatarId } from '@/contracts';
import { RingedAvatar } from '@/ui/kit';
import { Rise } from '@/ui/motion';
import { colors, fonts, type IslandKey } from '@/ui/theme';
import { ISLAND_BOX, Island } from './Island';

type Place = readonly [x: number, y: number, width: number];
type Layout = { width: number; height: number; places: readonly Place[] };

/** Where a day's islands lie, in percent of the picture: the start map, the postcard and the shared picture. */
const LAYOUTS = {
  map: { width: 390, height: 380, places: [[22, 72, 34], [75, 70, 27], [40, 39, 26], [55, 15, 23], [84, 34, 24]] },
  card: { width: 820, height: 500, places: [[16, 32, 22], [48, 40, 20], [84, 28, 21], [69, 76, 20], [24, 75, 22]] },
  picture: { width: 980, height: 850, places: [[16, 30, 26], [48, 38, 23.4], [84, 26, 24.7], [69, 75, 23.4], [24, 74, 26]] },
} as const satisfies Record<string, Layout>;

/** A soft curve through every point (Catmull–Rom). */
function curve(points: readonly (readonly [number, number])[]): string {
  const at = (index: number) => points[Math.min(points.length - 1, Math.max(0, index))]!;
  return points.reduce((path, point, index) => {
    if (index === 0) return `M${point[0]} ${point[1]}`;
    const [a, b, d] = [at(index - 2), at(index - 1), at(index + 1)];
    const x1 = b[0] + (point[0] - a[0]) / 5;
    const y1 = b[1] + (point[1] - a[1]) / 5;
    const x2 = point[0] - (d[0] - b[0]) / 5;
    const y2 = point[1] - (d[1] - b[1]) / 5;
    return `${path}C${x1} ${y1} ${x2} ${y2} ${point[0]} ${point[1]}`;
  }, '');
}

export type RouteStop = {
  island: IslandKey;
  /** The island's name under it; left out on the postcard. */
  name?: string;
  /** How the question there went: a flag when right, a cross when wrong. */
  correct?: boolean;
  /** The player is here. */
  here?: boolean;
};
export type Traveller = { id: string; avatar: AvatarId | null; stop: number; me?: boolean };

const SHOWN = 3;
/** An island's own middle sits this far above its origin. */
const MIDDLE = 4;

/** One day's islands in play order, joined by a dotted route, with whoever has reached them. */
export function DayRoute({ stops, travellers = [], layout, width, label, still = false }: { stops: readonly RouteStop[]; travellers?: readonly Traveller[]; layout: keyof typeof LAYOUTS; width: number; label: string; /** Drawn at once, for a picture. */ still?: boolean }) {
  const { width: sheet, height: sheetHeight, places } = LAYOUTS[layout];
  const height = (width * sheetHeight) / sheet;
  const shown = stops.slice(0, places.length);
  const dot = width / 105;
  return (
    <View style={{ width, height }} accessible accessibilityRole="image" accessibilityLabel={label}>
      <Svg width={width} height={height} style={styles.abs}>
        <Path d={curve(shown.map((_, index) => [(places[index]![0] * width) / 100, (places[index]![1] * height) / 100]))} fill="none" stroke={colors.white} strokeWidth={dot} strokeLinecap="round" strokeDasharray={[0.1, dot * 2.6]} />
      </Svg>
      {shown.map((stop, index) => {
        const [left, top, size] = places[index]!;
        const scale = (size * width) / 100 / 120;
        const x = (left * width) / 100;
        const y = (top * height) / 100;
        const crew = travellers.filter((traveller) => traveller.stop === index).sort((a, b) => Number(b.me ?? false) - Number(a.me ?? false));
        const missed = stop.correct === false;
        const land = (
          <View style={{ opacity: missed ? 0.55 : 1 }}>
            <Island category={stop.island} scale={scale} flag={stop.correct === true} />
          </View>
        );
        const cross = Math.max(18, scale * 24);
        return (
          <View key={`${stop.island}-${index}`} style={styles.stop} pointerEvents="none">
            <View style={[styles.abs, { left: x - ISLAND_BOX.left * scale, top: y + (MIDDLE - ISLAND_BOX.top) * scale }]}>{still ? land : <Rise delay={120 + index * 80}>{land}</Rise>}</View>
            {missed && (
              <View style={[styles.cross, { left: x + 34 * scale, top: y - 50 * scale, width: cross, height: cross, borderRadius: cross / 2 }]}>
                <Text style={[styles.crossText, { fontSize: cross * 0.7, lineHeight: cross * 0.95 }]} allowFontScaling={false}>
                  ×
                </Text>
              </View>
            )}
            {crew.length > 0 && (
              <View style={[styles.crew, { left: x - 90, top: y - 62 * scale - 16 }]}>
                {crew.slice(0, SHOWN).map((traveller, at) => (
                  <View key={traveller.id} style={{ marginLeft: at ? -12 : 0, zIndex: SHOWN - at }}>
                    <RingedAvatar id={traveller.avatar} size={traveller.me ? 42 : 32} ring={traveller.me ? colors.blue : colors.white} />
                  </View>
                ))}
                {crew.length > SHOWN && (
                  <View style={styles.more}>
                    <Text style={styles.moreText}>+{crew.length - SHOWN}</Text>
                  </View>
                )}
              </View>
            )}
            {stop.name && (
              <View style={[styles.nameRow, { left: x - 90, top: y + 52 * scale }]}>
                <Text style={[styles.name, stop.here && styles.nameHere]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                  {stop.name}
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  stop: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  crew: { position: 'absolute', width: 180, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  more: { marginLeft: -8, minWidth: 26, height: 26, borderRadius: 13, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  moreText: { fontFamily: fonts.bodyHeavy, fontSize: 12, color: colors.white },
  nameRow: { position: 'absolute', width: 180, alignItems: 'center' },
  name: { fontFamily: fonts.bodyHeavy, fontSize: 13.5, color: colors.ink },
  nameHere: { overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, backgroundColor: colors.blue, color: colors.white, fontSize: 13 },
  cross: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.down },
  crossText: { fontFamily: fonts.display, color: colors.white },
});
