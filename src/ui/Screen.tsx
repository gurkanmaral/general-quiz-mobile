import { router, useScrollToTop } from 'expo-router';
import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { useContext, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { useAccount } from '@/lib/account';
import { useNotifications } from '@/lib/notifications';
import { useProgress } from '@/lib/progress';
import { Avatar, Icon, PressBlock } from './kit';
import { colors, fonts, shadows } from './theme';
import { t, turkishCaps } from '@/lib/translate';

/** White wave ticks on the sea ground (still: the Today map has the moving ones). */
const TICKS: readonly (readonly [number, number])[] = [[8, 9], [72, 30], [30, 52], [88, 71], [12, 88]];
function SeaBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {TICKS.map(([left, top]) => (
        <Svg key={top} width={30} height={14} viewBox="-3 -9 30 14" style={{ position: 'absolute', left: `${left}%`, top: `${top}%` }}>
          <Path d="M0 0q6-6 12 0t12 0" fill="none" stroke={colors.white} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
        </Svg>
      ))}
    </View>
  );
}

/** The KNO. logo mark: the tilted yellow tile with its question mark. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <G transform="rotate(-6 512 512)">
        <Rect x={152.9} y={152.9} width={760} height={760} rx={190} fill="#18181c" />
        <Rect x={128.2} y={128.2} width={725.8} height={725.8} rx={172.9} fill={colors.yellow} stroke="#18181c" strokeWidth={34.2} />
        <Path
          d="M527.35 576.37L441.91 576.37L441.91 560.84Q441.91 527.83 455.18 506.47Q468.45 485.11 498.22 470.87L509.22 465.69Q538.35 452.10 553.88 436.56Q569.42 421.03 569.42 395.14Q569.42 376.37 560.03 363.10Q550.65 349.83 533.82 342.71Q516.99 335.59 494.34 335.59Q471.04 335.59 452.59 343.36Q434.14 351.13 423.46 366.66Q412.78 382.19 412.78 405.50L412.78 419.74L328.64 419.74L328.64 406.79Q328.64 362.13 350.65 329.77Q372.65 297.40 410.19 280.25Q447.73 263.10 494.34 263.10Q540.29 263.10 576.21 279.93Q612.14 296.76 632.85 326.53Q653.56 356.30 653.56 395.14Q653.56 433.97 639.32 458.89Q625.08 483.81 603.40 499.02Q581.72 514.23 559.06 525.24L548.06 530.42Q536.41 535.59 531.88 543.04Q527.35 550.48 527.35 564.72"
          fill="#18181c"
        />
        <Path d="M487.22 734.30Q461.33 734.30 443.53 717.15Q425.73 700 425.73 672.81Q425.73 645.63 443.53 628.47Q461.33 611.32 487.22 611.32Q513.75 611.32 531.23 628.47Q548.71 645.63 548.71 672.81Q548.71 700 531.23 717.15Q513.75 734.30 487.22 734.30" fill={colors.blue} />
      </G>
    </Svg>
  );
}

/**
 * A screen: a fixed top bar, the scrolling content, and an optional sticky action bar at the bottom
 * (the main action stays under the thumb). In a tab, tapping the active tab scrolls back to the top.
 */
export function Screen({
  children,
  header,
  footer,
  contentStyle,
  refreshing,
  onRefresh,
  scrollRef,
  ground = colors.paper,
  footerGround = colors.white,
  bare = false,
}: {
  children: ReactNode;
  header?: ReactNode;
  /** Sticky bottom actions (main CTA). */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: RefObject<ScrollViewInstance | null>;
  /** The colour everything sits on: the sea, an island's colour or the night. */
  ground?: string;
  footerGround?: string;
  /** No wave ticks. */
  bare?: boolean;
}) {
  const insets = useSafeAreaInsets();
  // Inside the tabs the tab bar already covers the home indicator.
  const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
  const ownRef = useRef<ScrollViewInstance>(null);
  const ref = scrollRef ?? ownRef;
  useScrollToTop(ref as RefObject<ScrollViewInstance>);
  const [scrolled, setScrolled] = useState(false);
  const bottomInset = inTabs ? 0 : insets.bottom;
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = event.nativeEvent.contentOffset.y > 4;
    if (next !== scrolled) setScrolled(next);
  };
  return (
    // The status bar area and the top bar sit outside the ScrollView, so content scrolls under neither.
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: ground }]}>
      {!bare && <SeaBackground />}
      {header && <View style={[styles.top, { backgroundColor: ground }, scrolled && styles.topScrolled]}>{header}</View>}
      <View style={styles.body}>
        <ScrollView
          ref={ref}
          onScroll={onScroll}
          scrollEventThrottle={32}
          contentContainerStyle={[styles.content, { paddingBottom: (footer ? 24 : bottomInset + 40) }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
          refreshControl={onRefresh ? <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={colors.ink} /> : undefined}
        >
          {children}
        </ScrollView>
      </View>
      {footer && <View style={[styles.footer, { backgroundColor: footerGround, paddingBottom: Math.max(bottomInset, 14) }]}>{footer}</View>}
    </View>
  );
}

/** Brand, Streak, notifications and the account button (web .knowledge-nav). */
export function AppHeader() {
  const { status, me, ready, openSignIn } = useAccount();
  const { streak } = useProgress();
  const { unread } = useNotifications();
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="link" accessibilityLabel={t('KNO home')} onPress={() => router.navigate('/')} style={styles.brand}>
        <LogoMark />
        <Text style={styles.wordmark}>
          KNO<Text style={{ color: colors.blue }}>.</Text>
        </Text>
      </Pressable>
      <View style={styles.headerEnd}>
        <View style={[styles.streak, streak.current > 0 && styles.streakOn]} accessibilityLabel={t('{0} day streak', streak.current)}>
          <Text style={[styles.flame, streak.current === 0 && { opacity: 0.35 }]}>🔥</Text>
          <Text style={styles.streakNumber}>{streak.current}</Text>
        </View>
        {ready && (
          <PressBlock
            flat
            radius={19}
            onPress={() => router.push('/notifications')}
            accessibilityLabel={unread > 0 ? t('Notifications, {0} unread', unread) : t('Notifications')}
            style={styles.bell}
          >
            <Icon name="bell" size={20} />
            {unread > 0 && (
              <View style={styles.bellCount}>
                <Text style={styles.bellCountText}>{unread > 9 ? '9+' : unread}</Text>
              </View>
            )}
          </PressBlock>
        )}
        {ready && me ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('Your profile')} onPress={() => router.navigate('/profile')}>
            <Avatar id={me.avatar} size="md" />
          </Pressable>
        ) : (
          <PressBlock
            flat
            radius={19}
            color={colors.ink}
            disabled={status === 'loading'}
            onPress={() => openSignIn(status === 'signedIn' ? 'profile' : 'signIn')}
            style={styles.signIn}
          >
            <Text style={styles.signInText}>{status === 'signedIn' ? t('Finish profile') : t('Sign in')}</Text>
          </PressBlock>
        )}
      </View>
    </View>
  );
}

/** Top bar for pushed screens: back button and a small title. */
export function BackBar({ title, onBack, right, color = colors.ink }: { title?: string; onBack?: () => void; right?: ReactNode; /** The title's colour on a dark ground. */ color?: string }) {
  return (
    <View style={styles.backBar}>
      <PressBlock flat radius={22} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} accessibilityLabel={t('Back')} style={styles.backButton}>
        <Icon name="back" size={20} />
      </PressBlock>
      {title ? (
        <Text style={[styles.backTitle, { color }]} numberOfLines={1}>
          {turkishCaps(title)}
        </Text>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 16, gap: 22 },
  top: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 10, zIndex: 2, borderBottomWidth: 1, borderBottomColor: 'transparent' },
  topScrolled: { borderBottomColor: colors.line },
  footer: { gap: 10, paddingHorizontal: 18, paddingTop: 14, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: colors.white, ...shadows.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordmark: { fontFamily: fonts.display, fontSize: 24, letterSpacing: -1, color: colors.ink },
  headerEnd: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 38, paddingHorizontal: 13, borderRadius: 19, backgroundColor: colors.white },
  streakOn: {},
  flame: { fontSize: 15 },
  streakNumber: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.ink },
  bell: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  bellCount: { position: 'absolute', top: -5, right: -5, minWidth: 19, height: 19, paddingHorizontal: 4, borderRadius: 10, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' },
  bellCountText: { fontFamily: fonts.bodyBlack, fontSize: 10, color: colors.ink },
  signIn: { height: 38, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center' },
  signInText: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.white },
  backBar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backTitle: { flex: 1, fontFamily: fonts.bodyHeavy, fontSize: 12, letterSpacing: 0.9, textTransform: 'uppercase', color: colors.ink },
});
