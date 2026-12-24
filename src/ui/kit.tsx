import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { haptics } from '@/lib/haptics';
import type { AvatarId, ContentLanguage } from '@/contracts';
import { AVATAR_ART, AVATAR_TILE } from '@/ui/avatarArt';
import { colors, fonts, islandFor, islands, radius as radii, shadows } from './theme';
import { OVERSHOOT } from './motion';
import { t, turkishCaps } from '@/lib/translate';

// ---------------------------------------------------------------------------------------------
// Text

type TxtProps = TextProps & { style?: StyleProp<TextStyle>; children?: ReactNode };

export function Display({ style, ...props }: TxtProps) {
  return <Text {...props} style={[styles.display, style]} />;
}

export function Body({ style, ...props }: TxtProps) {
  return <Text {...props} style={[styles.body, style]} />;
}

export function Strong({ style, ...props }: TxtProps) {
  return <Text {...props} style={[styles.strong, style]} />;
}

/** Small uppercase tracked label (web: dt, legend, eyebrow). */
export function Label({ style, children, language, ...props }: TxtProps & { language?: ContentLanguage }) {
  return (
    <Text {...props} style={[styles.label, style]}>
      {turkishCaps(children, language)}
    </Text>
  );
}

/** The small tinted capsule above a title (web .knowledge-kicker). */
export function Kicker({ children, color = colors.mint }: { children: ReactNode; color?: string }) {
  return (
    <View style={[styles.kickerFace, { backgroundColor: color }]}>
      <Text style={styles.kickerText}>{turkishCaps(children)}</Text>
    </View>
  );
}

/** A big page title ending in a blue full stop: "Quizzes." (iOS clips ascenders below ~1.1× line height.) */
export function PageTitle({ children, size = 44 }: { children: ReactNode; size?: number }) {
  return (
    <Display style={{ fontSize: size, lineHeight: Math.round(size * 1.1), letterSpacing: -size * 0.04 }}>
      {children}
      <Text style={{ color: colors.blue }}>.</Text>
    </Display>
  );
}

// ---------------------------------------------------------------------------------------------
// Panels: rounded, borderless, lifted off the sea by a soft shadow

type BlockProps = {
  children?: ReactNode;
  /** No shadow: for a panel inside another panel. */
  flat?: boolean;
  radius?: number;
  color?: string;
  /** A quiet dashed outline instead of a filled panel (locked, empty, "not yet"). */
  dashed?: boolean;
  style?: StyleProp<ViewStyle>;
  outerStyle?: StyleProp<ViewStyle>;
};

export function Block({ children, flat = false, radius = radii.card, color = colors.white, dashed = false, style, outerStyle }: BlockProps) {
  const lifted = !flat && !dashed;
  return (
    <View style={[{ borderRadius: radius, backgroundColor: dashed ? 'transparent' : color }, lifted && shadows.md, outerStyle]}>
      <View style={[{ borderRadius: radius, overflow: 'hidden' }, dashed && styles.dashed, style]}>{children}</View>
    </View>
  );
}

type Haptic = 'tap' | 'press' | 'select' | false;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A pressable panel that dips a little under the finger. */
export function PressBlock({
  children,
  onPress,
  disabled,
  flat = false,
  radius = radii.control,
  color = colors.white,
  style,
  outerStyle,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  testID,
  haptic = 'tap',
}: BlockProps & {
  /** Feedback on press; false for none. */
  haptic?: Haptic;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'radio' | 'link' | 'tab' | 'switch';
  accessibilityState?: { selected?: boolean; checked?: boolean; disabled?: boolean };
  testID?: string;
}) {
  const pressed = useSharedValue(0);
  const dip = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.035 * pressed.value }] }));
  return (
    <AnimatedPressable
      onPress={
        onPress &&
        (() => {
          if (haptic) haptics[haptic]();
          onPress();
        })
      }
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 90 });
      }}
      onPressOut={() => {
        pressed.value = withTiming(0, { duration: 400, easing: OVERSHOOT });
      }}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...accessibilityState }}
      testID={testID}
      style={[{ borderRadius: radius, backgroundColor: color, opacity: disabled ? 0.5 : 1 }, !flat && shadows.sm, outerStyle, dip]}
    >
      <View style={[{ borderRadius: radius }, style]}>{children}</View>
    </AnimatedPressable>
  );
}

type ButtonTone = 'ink' | 'lime' | 'white' | 'coral' | 'sky';
const TONES: Record<ButtonTone, { bg: string; fg: string }> = {
  ink: { bg: colors.ink, fg: colors.white },
  lime: { bg: colors.lime, fg: colors.ink },
  white: { bg: colors.white, fg: colors.ink },
  coral: { bg: colors.coral, fg: colors.ink },
  sky: { bg: colors.panel, fg: colors.ink },
};

/** A capsule button; the dark ink capsule is the main action. */
export function Button({
  label,
  onPress,
  tone = 'ink',
  size = 'md',
  disabled,
  busy,
  icon,
  style,
  accessibilityLabel,
  testID,
  haptic,
}: {
  haptic?: Haptic;
  label: string;
  onPress?: () => void;
  tone?: ButtonTone;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  busy?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}) {
  const { bg, fg } = TONES[tone];
  const height = size === 'lg' ? 56 : size === 'md' ? 50 : 38;
  const fontSize = size === 'lg' ? 17 : size === 'md' ? 16 : 13.5;
  return (
    <PressBlock
      onPress={onPress}
      disabled={disabled || busy}
      color={bg}
      radius={height / 2}
      flat={tone !== 'white'}
      outerStyle={style}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      haptic={haptic ?? (size === 'lg' ? 'press' : 'tap')}
      style={[styles.buttonFace, { minHeight: height, paddingHorizontal: size === 'sm' ? 15 : 22 }, tone === 'white' && styles.buttonOutline]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          <Text style={[styles.buttonText, { color: fg, fontSize }]}>{label}</Text>
          {icon && <Icon name={icon} size={fontSize + 3} color={fg} />}
        </>
      )}
    </PressBlock>
  );
}

/** A plain text action (web .kno-sheet-link). */
export function LinkButton({ label, onPress, color = colors.blue, disabled }: { label: string; onPress: () => void; color?: string; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" hitSlop={8} style={{ opacity: disabled ? 0.5 : 1 }}>
      {({ pressed }) => <Text style={[styles.link, { color, opacity: pressed ? 0.6 : 1 }]}>{label}</Text>}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------------------------
// Chips, notes, fields

export function Chip({ label, color = colors.white, dashed = false, textColor = colors.ink, style }: { label: string; color?: string; dashed?: boolean; textColor?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.chip, { backgroundColor: dashed ? 'transparent' : color }, dashed && styles.chipDashed, style]}>
      <Text style={[styles.chipText, { color: textColor }]}>{turkishCaps(label)}</Text>
    </View>
  );
}

/** "Technology island": the category as its island's colour dot on its pale tint. */
export function CategoryChip({ category, plain = false, style }: { category: string; /** Just the category name. */ plain?: boolean; style?: StyleProp<ViewStyle> }) {
  const look = islands[islandFor(category)];
  return (
    <View style={[styles.category, { backgroundColor: look.tint }, style]}>
      <View style={[styles.categoryDot, { backgroundColor: look.land }]} />
      <Text style={styles.categoryText} numberOfLines={1}>
        {plain ? t(category) : t('{0} island', t(category))}
      </Text>
    </View>
  );
}

/** A quiet note box (web .kno-page-note). */
export function Note({ children, tone = 'plain', action }: { children: ReactNode; tone?: 'plain' | 'error' | 'success'; action?: { label: string; onPress: () => void } }) {
  const bg = tone === 'error' ? colors.blush : tone === 'success' ? colors.mint : '#ebf6ff';
  return (
    <View style={[styles.note, { backgroundColor: bg }]} accessibilityRole={tone === 'error' ? 'alert' : undefined}>
      <Text style={styles.noteText}>{children}</Text>
      {action && <LinkButton label={action.label} onPress={action.onPress} />}
    </View>
  );
}

export function Field({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput placeholderTextColor={colors.muted} {...props} accessibilityLabel={label} style={[styles.input, style]} />
      {hint && <Body style={styles.hint}>{hint}</Body>}
    </View>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="alert" style={styles.error}>
      {children}
    </Text>
  );
}

/** Placeholder cards that pulse while content loads (instead of a "Loading…" line). */
export function Skeleton({ count = 3, height = 120, label = t('Loading') }: { count?: number; height?: number; label?: string }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 750 }), -1, true);
  }, [pulse]);
  const style = useAnimatedStyle(() => ({ opacity: 0.5 + pulse.value * 0.4 }));
  return (
    <View style={styles.skeletons} accessible accessibilityLabel={label} accessibilityRole="progressbar">
      {Array.from({ length: count }, (_, index) => (
        <Animated.View key={index} style={[styles.skeleton, { height }, style]}>
          <View style={styles.skeletonLine} />
          <View style={[styles.skeletonLine, styles.skeletonShort]} />
        </Animated.View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Avatar

export const AVATARS: Record<AvatarId, { label: string; color: string }> = {
  owl: { label: t('Story Owl'), color: AVATAR_TILE.owl },
  scout: { label: t('Scout'), color: AVATAR_TILE.scout },
  fox: { label: t('Fox'), color: AVATAR_TILE.fox },
  robot: { label: t('Robot'), color: AVATAR_TILE.robot },
  cat: { label: t('Cat'), color: AVATAR_TILE.cat },
  octopus: { label: t('Octopus'), color: AVATAR_TILE.octopus },
  rocket: { label: t('Rocket'), color: AVATAR_TILE.rocket },
  cactus: { label: t('Cactus'), color: AVATAR_TILE.cactus },
  panda: { label: t('Panda'), color: AVATAR_TILE.panda },
  frog: { label: t('Frog'), color: AVATAR_TILE.frog },
  penguin: { label: t('Penguin'), color: AVATAR_TILE.penguin },
  unicorn: { label: t('Unicorn'), color: AVATAR_TILE.unicorn },
  dragon: { label: t('Dragon'), color: AVATAR_TILE.dragon },
  bee: { label: t('Bee'), color: AVATAR_TILE.bee },
  turtle: { label: t('Turtle'), color: AVATAR_TILE.turtle },
  whale: { label: t('Whale'), color: AVATAR_TILE.whale },
  lion: { label: t('Lion'), color: AVATAR_TILE.lion },
  koala: { label: t('Koala'), color: AVATAR_TILE.koala },
  alien: { label: t('Alien'), color: AVATAR_TILE.alien },
  ghost: { label: t('Ghost'), color: AVATAR_TILE.ghost },
  wizard: { label: t('Wizard'), color: AVATAR_TILE.wizard },
  ufo: { label: t('UFO'), color: AVATAR_TILE.ufo },
  dj: { label: t('DJ'), color: AVATAR_TILE.dj },
  planet: { label: t('Planet'), color: AVATAR_TILE.planet },
};

const AVATAR_SIZES = { sm: 30, md: 38, lg: 56, xl: 84 } as const;

export function Avatar({ id, size = 'md', faded = false }: { id: AvatarId | null; size?: keyof typeof AVATAR_SIZES | number; faded?: boolean }) {
  const avatar = id ? AVATARS[id] : undefined;
  const side = typeof size === 'number' ? size : AVATAR_SIZES[size];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.avatar, { width: side, height: side, borderRadius: side / 2, backgroundColor: avatar?.color ?? colors.white, opacity: faded ? 0.5 : 1 }]}
    >
      {id ? <SvgXml xml={AVATAR_ART[id]} width={side} height={side} /> : <Text style={{ fontFamily: fonts.display, fontSize: side * 0.5, lineHeight: side * 0.66, color: colors.muted }}>?</Text>}
    </View>
  );
}

/** An avatar in a coloured ring (white, or blue for the player). */
export function RingedAvatar({ id, size, ring = colors.white, width = 3 }: { id: AvatarId | null; size: number; ring?: string; width?: number }) {
  return (
    <View style={{ padding: width, borderRadius: size, backgroundColor: ring }}>
      <Avatar id={id} size={size} />
    </View>
  );
}

/** "4/5" as the largest thing on the screen, its slash in blue. */
export function BigScore({ score, total, size = 72, color = colors.ink, slash = colors.blue }: { score: number; total: number; size?: number; color?: string; slash?: string }) {
  return (
    <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.12), letterSpacing: -size * 0.06, color }} maxFontSizeMultiplier={1.2}>
      {score}
      <Text style={{ color: slash }}>/</Text>
      {total}
    </Text>
  );
}

// ---------------------------------------------------------------------------------------------
// Icons (stroke paths, the same shapes as the web's inline SVGs)

export type IconName = 'arrow' | 'down' | 'play' | 'bell' | 'today' | 'quizzes' | 'lobby' | 'library' | 'profile' | 'close' | 'back' | 'share' | 'check';

const PATHS: Record<IconName, string> = {
  arrow: 'M4 10h11M11 6l4 4-4 4',
  down: 'M10 4v11M6 11l4 4 4-4',
  play: 'm7 5 9 5-9 5V5Z',
  bell: 'M5 14V9a5 5 0 1 1 10 0v5l1.6 1.6H3.4L5 14ZM8.3 17.5h3.4',
  today: 'M4 5h12v11H4zM4 8.5h12M7.5 3v3.5M12.5 3v3.5',
  quizzes: 'M3.5 3.5h5.5v5.5H3.5zM11 3.5h5.5v5.5H11zM3.5 11h5.5v5.5H3.5zM11 11h5.5v5.5H11z',
  lobby: 'M7.5 9.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6ZM2.5 16c.5-2.8 2.5-4.2 5-4.2s4.5 1.4 5 4.2M13 4.2a2.7 2.7 0 0 1 0 5.1M14.5 12c1.7.5 2.8 1.8 3.1 4',
  library: 'M4 4h3v12H4zM8.5 4h3v12h-3zM13 4.6l2.8-.8 2.4 11.4-2.8.8z',
  profile: 'M10 10a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM4 16.5c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5',
  close: 'M5 5l10 10M15 5 5 15',
  back: 'M16 10H5M9 6l-4 4 4 4',
  share: 'M10 3v10M6 7l4-4 4 4M4 12v4h12v-4',
  check: 'm4 10.5 4 4 8-9',
};

export function Icon({ name, size = 20, color = colors.ink, strokeWidth = 2.2 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" accessibilityElementsHidden importantForAccessibility="no">
      <Path d={PATHS[name]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill={name === 'play' ? color : 'none'} />
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display, color: colors.ink, letterSpacing: -0.6 },
  body: { fontFamily: fonts.body, color: colors.ink, fontSize: 15, lineHeight: 22 },
  strong: { fontFamily: fonts.bodyHeavy, color: colors.ink, fontSize: 15 },
  label: { fontFamily: fonts.bodyHeavy, color: colors.ink, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase' },
  kickerFace: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  kickerText: { fontFamily: fonts.bodyHeavy, fontSize: 11, letterSpacing: 0.9, textTransform: 'uppercase', color: colors.ink },
  dashed: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.faint },
  buttonFace: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  buttonOutline: { borderWidth: 1, borderColor: colors.line },
  buttonText: { fontFamily: fonts.bodyHeavy, letterSpacing: -0.1 },
  link: { fontFamily: fonts.bodyHeavy, fontSize: 14, textDecorationLine: 'underline' },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  chipDashed: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.faint },
  chipText: { fontFamily: fonts.bodyHeavy, fontSize: 10.5, letterSpacing: 0.5, textTransform: 'uppercase' },
  category: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, height: 28, paddingLeft: 9, paddingRight: 12, borderRadius: 14, flexShrink: 1 },
  categoryDot: { width: 10, height: 10, borderRadius: 5 },
  categoryText: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.ink, flexShrink: 1 },
  note: { gap: 8, padding: 16, borderRadius: radii.control },
  noteText: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: colors.ink },
  field: { gap: 7 },
  input: { minHeight: 52, paddingHorizontal: 18, borderRadius: 26, backgroundColor: colors.panel, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink },
  hint: { fontSize: 13, color: colors.muted },
  error: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: colors.down },
  skeletons: { gap: 14 },
  skeleton: { justifyContent: 'flex-end', gap: 10, padding: 18, borderRadius: radii.card, backgroundColor: 'rgba(255,255,255,0.7)' },
  skeletonLine: { height: 14, width: '70%', borderRadius: 7, backgroundColor: colors.panel },
  skeletonShort: { width: '40%' },
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
