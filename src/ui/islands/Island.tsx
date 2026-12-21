import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors, islands, type IslandKey } from '@/ui/theme';
import { ISLAND_ART } from './islandArt';

/** Every island is drawn around its own origin, inside this box (the tallest landmark and the widest shore fit). */
export const ISLAND_BOX = { left: 70, top: 82, width: 140, height: 146 } as const;
/** The shallow water reaches further out than the land. */
export const HALO_BOX = { left: 82, top: 64, width: 164, height: 144 } as const;

function Flag({ at }: { at: readonly [number, number] }) {
  return (
    <G transform={`translate(${at[0]} ${at[1]})`}>
      <Ellipse rx={3.2} ry={1.6} fill={colors.ink} />
      <Rect x={-1.1} y={-21} width={2.2} height={21} rx={1.1} fill={colors.ink} />
      <Path d="M1-21L15-16.5L1-12Z" fill={colors.blue} />
    </G>
  );
}

/**
 * One island of the archipelago, by category: shore rim, hills and its landmark. `scale` 1 draws it
 * 140 × 146; the origin sits at (70, 82) × scale. Small sizes leave `detail` off, as the phone map does.
 */
export const Island = memo(function Island({
  category,
  scale = 1,
  detail = false,
  flag = false,
  beacon = true,
}: {
  category: IslandKey;
  scale?: number;
  /** The small parts that only read at larger sizes. */
  detail?: boolean;
  /** The "visited" flag. */
  flag?: boolean;
  /** Draw the island's light (off when something else animates it). */
  beacon?: boolean;
}) {
  const art = ISLAND_ART[category];
  const look = islands[category];
  return (
    <Svg
      width={ISLAND_BOX.width * scale}
      height={ISLAND_BOX.height * scale}
      viewBox={`${-ISLAND_BOX.left} ${-ISLAND_BOX.top} ${ISLAND_BOX.width} ${ISLAND_BOX.height}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {art.pre ? art.pre() : <Path d={art.sil} fill={colors.deep} stroke={colors.deep} strokeWidth={9} strokeLinejoin="round" transform="translate(0 9)" />}
      <Path d={art.sil} fill={look.land} stroke={look.shore} strokeWidth={9} strokeLinejoin="round" />
      {art.art(detail)}
      {beacon && art.beacon && (
        <>
          <Circle cx={art.beacon[0]} cy={art.beacon[1]} r={7} fill={colors.coral} opacity={0.3} />
          <Circle cx={art.beacon[0]} cy={art.beacon[1]} r={3.4} fill={colors.coral} />
        </>
      )}
      {flag && <Flag at={art.flag} />}
    </Svg>
  );
});

/** The pale shallow water around an island; sits under the route and the land. */
export const IslandHalo = memo(function IslandHalo({ category, scale = 1 }: { category: IslandKey; scale?: number }) {
  const art = ISLAND_ART[category];
  const outline = art.hsil ?? art.sil;
  return (
    <Svg
      width={HALO_BOX.width * scale}
      height={HALO_BOX.height * scale}
      viewBox={`${-HALO_BOX.left} ${-HALO_BOX.top} ${HALO_BOX.width} ${HALO_BOX.height}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path d={outline} fill={colors.halo} stroke={colors.halo} strokeWidth={36} strokeLinejoin="round" transform="translate(0 6)" />
      <Path d={outline} fill={colors.shallow} stroke={colors.shallow} strokeWidth={18} strokeLinejoin="round" transform="translate(0 4)" />
    </Svg>
  );
});
