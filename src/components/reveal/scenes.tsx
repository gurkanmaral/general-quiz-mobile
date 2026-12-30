import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { Scene } from '@/contracts';
import { haptics } from '@/lib/haptics';
import { LOCALE, localize, t } from '@/lib/translate';
import { Button, Display, Icon } from '@/ui/kit';
import { useEnter } from '@/ui/motion';
import { colors, fonts, islands, night, type IslandKey } from '@/ui/theme';
import { Slider } from './Slider';
import { Boiling, Choir, Jellyfish, Nose, Prism, Runes, Tablet } from './specials';
import { EiffelTower, Pantry, Particles, Prints, QrCode, Route, Sax, Spectrum } from './specials2';
import { StageScene } from './stages';

type Of<T extends Scene['type']> = Extract<Scene, { type: T }>;
type Look = { island: IslandKey };

/** Special scenes on white; the others are drawn at night. */
const DAYLIGHT: readonly string[] = ['nepal', 'blood', 'tablet', 'nose'];

/** Scenes drawn on the night panel; the rest sit on white. */
export function isNight(scene: Scene): boolean {
  return scene.type === 'symbol' || scene.type === 'silence' || scene.type === 'strings' || scene.type === 'choice' || (scene.type === 'compare' && Boolean(scene.sweep)) || (scene.type === 'special' && !DAYLIGHT.includes(scene.name));
}

/** `intro` (the answer) goes under a painted scene's picture and above every other scene. */
export function SceneView({ scene, island, intro }: { scene: Scene; intro?: ReactNode } & Look) {
  if (scene.type === 'stage') return <StageScene name={scene.name} intro={intro} />;
  return (
    <>
      {intro}
      <PlainScene scene={scene} island={island} />
    </>
  );
}

function PlainScene({ scene, island }: { scene: Exclude<Scene, { type: 'stage' }> } & Look) {
  switch (scene.type) {
    case 'timeline':
      return <Timeline scene={scene} island={island} />;
    case 'compare':
      return scene.sweep ? <Sweep scene={scene} sweep={scene.sweep} /> : scene.layout === 'towers' ? <Towers scene={scene} island={island} /> : <Bars scene={scene} island={island} />;
    case 'symbol':
      return <Sign scene={scene} island={island} />;
    case 'choice':
      return <Choice scene={scene} />;
    case 'quote':
      return <Quote scene={scene} />;
    case 'checklist':
      return <Checklist scene={scene} island={island} />;
    case 'strings':
      return <Strings scene={scene} />;
    case 'silence':
      return <Silence scene={scene} />;
    case 'special':
      return <Special name={scene.name} />;
    case 'people':
      return <People scene={scene} island={island} />;
    case 'count':
      return <Count scene={scene} island={island} />;
  }
}

function Special({ name }: { name: Of<'special'>['name'] }) {
  switch (name) {
    case 'venus':
      return <Venus />;
    case 'nepal':
      return <Nepal />;
    case 'blood':
      return <Blood />;
    case 'jellyfish':
      return <Jellyfish />;
    case 'prism':
      return <Prism />;
    case 'runes':
      return <Runes />;
    case 'choir':
      return <Choir />;
    case 'boiling':
      return <Boiling />;
    case 'tablet':
      return <Tablet />;
    case 'nose':
      return <Nose />;
    case 'pantry':
      return <Pantry />;
    case 'route':
      return <Route />;
    case 'sax':
      return <Sax />;
    case 'particles':
      return <Particles />;
    case 'tower':
      return <EiffelTower />;
    case 'spectrum':
      return <Spectrum />;
    case 'qrcode':
      return <QrCode />;
    case 'prints':
      return <Prints />;
  }
}

const count = (value: number) => new Intl.NumberFormat(LOCALE).format(value);

// ---------------------------------------------------------------------------------------------
// Timeline

const LINE = 250;
/** Room a label needs before the next one starts. */
const LABEL = 56;

function Timeline({ scene, island }: { scene: Of<'timeline'> } & Look) {
  const { points } = scene;
  const gaps = points.slice(1).map((point, at) => point.year - points[at]!.year);
  const total = gaps.reduce((sum, gap) => sum + gap, 0) || 1;
  // To scale, but never so close that two labels collide.
  const heights = gaps.map((gap) => Math.max(LABEL, (gap / total) * LINE));
  return (
    <View>
      {points.map((point, at) => {
        const gap = gaps[at];
        // Only round numbers for spans of centuries: the dates themselves are "about".
        const years = gap === undefined ? 0 : gap >= 10_000 ? Math.round(gap / 1000) * 1000 : gap >= 1000 ? Math.round(gap / 100) * 100 : gap >= 100 ? Math.round(gap / 10) * 10 : gap;
        return (
          <View key={point.year} style={gap === undefined ? styles.lastStop : { height: heights[at] }}>
            {gap !== undefined && <View style={[styles.rail, { backgroundColor: at === 0 ? islands[island].hill : colors.coral }]} />}
            <View style={styles.stop}>
              <View style={[styles.dot, { backgroundColor: point.main ? colors.ink : islands[island].hill }]} />
              <View style={styles.stopText}>
                <Display style={point.main ? styles.stopMain : styles.stopLabel}>{localize(point.label)}</Display>
                <Text style={styles.small}>{localize(point.when)}</Text>
              </View>
            </View>
            {gap !== undefined && heights[at]! >= 92 && (
              <View style={styles.spanRow}>
                <Text style={[styles.span, { backgroundColor: islands[island].tint }]}>{gap < 100 ? t('{0} years', gap) : t('about {0} years', count(years))}</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Compare

function Bar({ share, color, delay }: { share: number; color: string; delay: number }) {
  const grow = useEnter(delay, 650);
  const style = useAnimatedStyle(() => ({ width: `${Math.min(100, Math.max(1.5, share * 100 * grow.value))}%` }));
  return (
    <View style={styles.barTrack}>
      <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />
    </View>
  );
}

function Bars({ scene, island }: { scene: Of<'compare'> } & Look) {
  const most = Math.max(...scene.items.map((item) => item.value));
  return (
    <View style={styles.bars}>
      {scene.items.map((item, at) => (
        <View key={item.label.en} style={styles.barRow} accessible>
          <View style={styles.barHead}>
            <Text style={[styles.barLabel, item.main && styles.barMain]}>{localize(item.label)}</Text>
            <Display style={item.main ? styles.barValueMain : styles.barValue}>{localize(item.display)}</Display>
          </View>
          <Bar share={item.value / most} color={item.main ? colors.coral : islands[island].hill} delay={120 + at * 110} />
        </View>
      ))}
    </View>
  );
}

/** Shapes per row and the cell each one sits in. */
const SHAPES = {
  triangle: { across: 11, width: 28, height: 26, path: 'M13 1L24 22H2Z' },
  star: { across: 7, width: 44, height: 38, path: 'M19 2L23.6 11.6L34 13L26.4 20.3L28.3 30.7L19 25.6L9.7 30.7L11.6 20.3L4 13L14.4 11.6Z' },
} as const;

function Count({ scene, island }: { scene: Of<'count'> } & Look) {
  const shape = SHAPES[scene.icon];
  return (
    <View style={styles.bars}>
      {scene.items.map((item) => {
        const full = Math.round(item.value / scene.unit);
        const all = Math.max(full, Math.round((item.of ?? item.value) / scene.unit));
        const height = Math.ceil(all / shape.across) * shape.height;
        return (
          <View key={item.label.en} style={styles.barRow} accessible>
            <View style={styles.barHead}>
              <Text style={[styles.barLabel, item.main && styles.barMain]}>{localize(item.label)}</Text>
              <Display style={item.main ? styles.barValueMain : styles.barValue}>{localize(item.display)}</Display>
            </View>
            <View style={{ width: '100%', aspectRatio: (shape.across * shape.width) / height }}>
              <Svg width="100%" height="100%" viewBox={`0 0 ${shape.across * shape.width} ${height}`}>
                {Array.from({ length: all }, (_, at) => (
                  <G key={at} x={(at % shape.across) * shape.width} y={Math.floor(at / shape.across) * shape.height}>
                    <Path d={shape.path} fill={at >= full ? colors.stone : item.main ? colors.coral : islands[island].hill} />
                  </G>
                ))}
              </Svg>
            </View>
          </View>
        );
      })}
      <Text style={styles.small}>{localize(scene.note)}</Text>
    </View>
  );
}

const TOWER = 190;

function Tower({ height, color, delay }: { height: number; color: string; delay: number }) {
  const grow = useEnter(delay, 650);
  const style = useAnimatedStyle(() => ({ height: height * Math.max(0, grow.value) }));
  return <Animated.View style={[styles.tower, { backgroundColor: color }, style]} />;
}

function Towers({ scene, island }: { scene: Of<'compare'> } & Look) {
  const most = Math.max(...scene.items.map((item) => item.value));
  return (
    <View style={styles.towers}>
      {scene.items.map((item, at) => (
        <View key={item.label.en} style={styles.towerItem} accessible>
          <View style={styles.towerRoom}>
            <Display style={styles.towerValue}>{localize(item.display)}</Display>
            <Tower height={(item.value / most) * TOWER} color={item.main ? colors.coral : islands[island].hill} delay={120 + at * 110} />
          </View>
          <Text style={[styles.towerLabel, item.main && styles.barMain]}>{localize(item.label)}</Text>
        </View>
      ))}
    </View>
  );
}

/** Drag a value past each item, e.g. a temperature past melting points. */
function Sweep({ scene, sweep }: { scene: Of<'compare'>; sweep: NonNullable<Of<'compare'>['sweep']> }) {
  const [value, setValue] = useState(Math.round((sweep.max * 0.52) / sweep.step) * sweep.step);
  return (
    <View style={styles.sweep}>
      {scene.items.map((item) => {
        const passed = value >= item.value;
        return (
          <View key={item.label.en} style={[styles.sweepRow, { backgroundColor: passed ? colors.coral : night.raised }]} accessible>
            <Text style={[styles.sweepLabel, { color: passed ? colors.ink : night.text }]}>{localize(item.label)}</Text>
            <Text style={[styles.sweepState, { color: passed ? colors.ink : night.soft }]}>{passed ? localize(sweep.passed) : localize(item.display)}</Text>
          </View>
        );
      })}
      <Slider label={localize(sweep.label)} display={`${count(value)} ${sweep.unit}`} value={value} max={sweep.max} step={sweep.step} onChange={setValue} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Symbol, choice, quote, checklist

function Sign({ scene, island }: { scene: Of<'symbol'> } & Look) {
  const enter = useEnter(80, 550);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: 0.7 + 0.3 * enter.value }] }));
  const size = scene.symbol.length > 2 ? 96 : 180;
  return (
    <View style={styles.sign}>
      <Animated.View style={pop}>
        <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 1.2), color: islands[island].land }} maxFontSizeMultiplier={1}>
          {scene.symbol}
        </Text>
      </Animated.View>
      <View style={styles.pair}>
        {scene.sides.map((side) => (
          <View key={side.label.en} style={styles.tile} accessible>
            <Display style={styles.tileValue}>{localize(side.value)}</Display>
            <Text style={styles.tileLabel}>{localize(side.label)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Choice({ scene }: { scene: Of<'choice'> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const result = picked === null ? scene.prompt : scene.items[picked]!.result;
  return (
    <View style={styles.choice}>
      <View style={styles.pair}>
        {scene.items.map((item, at) => (
          <Pressable
            key={item.label.en}
            accessibilityRole="button"
            accessibilityState={{ selected: picked === at }}
            onPress={() => {
              // The keys play their own loudness under the finger.
              if (scene.look === 'keys' && at === 0) haptics.select();
              else haptics.press();
              setPicked(at);
            }}
            style={({ pressed }) => [scene.look === 'pills' ? styles.pill : styles.key, { backgroundColor: item.color, opacity: picked === null || picked === at ? 1 : 0.45, transform: [{ translateY: pressed ? 5 : 0 }] }]}
            testID={`choice-${at + 1}`}
          >
            {scene.look === 'pills' && <View style={styles.pillShine} />}
            <Display style={scene.look === 'pills' ? styles.pillText : [styles.keyText, { fontSize: at === 0 ? 17 : 30, lineHeight: at === 0 ? 22 : 36 }]}>{localize(item.label)}</Display>
          </Pressable>
        ))}
      </View>
      <Animated.Text key={picked ?? 'prompt'} entering={FadeIn.duration(250)} style={styles.choiceText} accessibilityLiveRegion="polite">
        {localize(result)}
      </Animated.Text>
    </View>
  );
}

function Quote({ scene }: { scene: Of<'quote'> }) {
  if (scene.look === 'logbook') {
    return (
      <View style={styles.logbook} accessible>
        {[0, 1, 2, 3, 4, 5].map((line) => (
          <View key={line} style={[styles.ruled, { top: 34 + line * 36 }]} />
        ))}
        <View style={styles.tape}>
          <Svg width={104} height={70} viewBox="0 0 104 70">
            <Path d="M50 30Q28 2 6 12Q4 34 30 40Q18 48 24 58Q42 58 50 42Z" fill="#a98a63" />
            <Path d="M54 30Q76 2 98 12Q100 34 74 40Q86 48 80 58Q62 58 54 42Z" fill="#a98a63" />
            <Path d="M14 18Q28 18 40 32M90 18Q76 18 64 32" stroke="#6f5638" strokeWidth={3} strokeLinecap="round" fill="none" />
            <Ellipse cx={52} cy={38} rx={6} ry={18} fill="#4d3b26" />
            <Path d="M49 21Q42 10 36 9M55 21Q62 10 68 9" stroke="#4d3b26" strokeWidth={2.5} strokeLinecap="round" fill="none" />
          </Svg>
          <View style={styles.tapeStrip} />
        </View>
        <Display style={styles.logText}>{localize(scene.text)}</Display>
        <Text style={styles.small}>{localize(scene.by)}</Text>
      </View>
    );
  }
  if (scene.look === 'page') {
    return (
      <View style={styles.page} accessible>
        <Text style={styles.pageMark}>“</Text>
        <Display style={styles.pageText}>{localize(scene.text)}</Display>
        <Text style={styles.small}>{localize(scene.by)}</Text>
      </View>
    );
  }
  return (
    <View style={styles.coverRow} accessible>
      <View style={styles.cover}>
        <View style={styles.door} />
        <View style={styles.doorLight} />
        <View style={styles.spine} />
      </View>
      <View style={styles.coverText}>
        <Display style={styles.quoteText}>{localize(scene.text)}</Display>
        <Text style={styles.small}>{localize(scene.by)}</Text>
      </View>
    </View>
  );
}

function Checklist({ scene, island }: { scene: Of<'checklist'> } & Look) {
  return (
    <View style={styles.checklist}>
      {scene.rows.map((row) => (
        <View key={row.label.en} style={[styles.film, { backgroundColor: row.main ? islands[island].tint : colors.panel }]} accessible accessibilityLabel={`${localize(row.label)}, ${localize(row.when)}: ${scene.columns.map((column) => localize(column)).join(', ')}`}>
          <View style={styles.filmHead}>
            <Display style={styles.filmTitle}>{localize(row.label)}</Display>
            <Text style={styles.small}>{localize(row.when)}</Text>
          </View>
          <View style={styles.ticks}>
            {scene.columns.map((column) => (
              <View key={column.en} style={styles.tick}>
                <View style={[styles.tickDot, { backgroundColor: row.main ? colors.coral : colors.ink }]}>
                  <Icon name="check" size={16} color={row.main ? colors.ink : colors.white} strokeWidth={3} />
                </View>
                <Text style={styles.tickText} numberOfLines={1} adjustsFontSizeToFit>
                  {localize(column)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// People: one person, their children, a grandchild under each

function People({ scene, island }: { scene: Of<'people'> } & Look) {
  const line = islands[island].hill;
  return (
    <View style={styles.people}>
      <View style={[styles.trunk, { backgroundColor: line }]} />
      <View style={[styles.person, styles.personRoot]} accessible>
        <Display style={styles.personMain}>{localize(scene.root.name)}</Display>
        <Text style={[styles.personNote, { color: colors.white }]}>{localize(scene.root.note)}</Text>
      </View>
      <View style={styles.branches}>
        {scene.branches.map((branch, at) => {
          const people = branch.child ? [branch, branch.child] : [branch];
          const only = scene.branches.length === 1;
          return (
            <View key={branch.name.en} style={styles.branch}>
              {!only && <View style={[styles.across, { backgroundColor: line, left: at === 0 ? '50%' : -5, right: at === scene.branches.length - 1 ? '50%' : -5 }]} />}
              {people.map((person, level) => (
                <View key={person.name.en} style={styles.branchPerson}>
                  <View style={[styles.stem, { backgroundColor: line }]} />
                  <View style={[styles.person, { backgroundColor: level === 0 ? islands[island].tint : colors.panel }]} accessible>
                    <Display style={styles.personName} numberOfLines={1} adjustsFontSizeToFit>
                      {localize(person.name)}
                    </Display>
                    <Text style={styles.personNote}>{localize(person.note)}</Text>
                  </View>
                </View>
              ))}
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Strings: pluck them

function StringLine({ index, thick }: { index: number; thick: boolean }) {
  const swing = useSharedValue(0);
  const still = useReducedMotion();
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: swing.value }] }));
  const pluck = () => {
    haptics.select();
    if (!still) swing.value = withSequence(...[7, -6, 5, -4, 3, -2, 1, 0].map((y) => withTiming(y, { duration: 55 })));
  };
  return (
    <Pressable onPressIn={pluck} accessibilityRole="button" accessibilityLabel={t('Pluck string {0}', index + 1)} style={styles.stringTouch}>
      <Animated.View style={[styles.string, { height: thick ? 4 : 2 }, style]} />
    </Pressable>
  );
}

function Strings({ scene }: { scene: Of<'strings'> }) {
  let index = -1;
  return (
    <View style={styles.strings}>
      <Text style={styles.nightHint}>{t('Touch the strings.')}</Text>
      <View style={styles.neck}>
        {[18, 36, 54, 72, 88].map((left) => (
          <View key={left} pointerEvents="none" style={[styles.fret, { left: `${left}%` }]} />
        ))}
        {scene.courses.map((size, course) => (
          <View key={course} style={styles.course}>
            {Array.from({ length: size }, (_, at) => {
              index += 1;
              return <StringLine key={at} index={index} thick={at === size - 1} />;
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Silence: listen to nothing

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function Silence({ scene }: { scene: Of<'silence'> }) {
  const [seconds, setSeconds] = useState(0);
  const [playing, setPlaying] = useState(false);
  const since = useRef(0);
  useEffect(() => {
    if (!playing) return;
    since.current = Date.now();
    const timer = setInterval(() => {
      const now = Math.min(scene.seconds, Math.floor((Date.now() - since.current) / 1000));
      setSeconds(now);
      if (now >= scene.seconds) setPlaying(false);
    }, 250);
    return () => clearInterval(timer);
  }, [playing, scene.seconds]);
  const done = seconds >= scene.seconds;
  return (
    <View style={styles.silence}>
      <Text style={styles.clock} maxFontSizeMultiplier={1.1}>
        {clock(seconds)}
        <Text style={styles.clockTotal}> / {clock(scene.seconds)}</Text>
      </Text>
      <View style={styles.flat}>
        <View style={[styles.flatFill, { width: `${(seconds / scene.seconds) * 100}%` }]} />
      </View>
      <Text style={styles.choiceText} accessibilityLiveRegion="polite">
        {playing ? t('What can you hear right now? That is the piece.') : done ? t('You heard the whole piece.') : seconds > 0 ? t('You listened for {0} seconds.', seconds) : t('Press play and listen.')}
      </Text>
      <Button
        tone="white"
        label={playing ? t('Stop') : t('Play the piece')}
        onPress={() => {
          if (!playing) setSeconds(0);
          setPlaying(!playing);
        }}
        testID="silence"
      />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Venus: its year ends before its day does

const YEAR = 225;
const SPIN = 243;
const ORBIT = 88;

function Venus() {
  const [day, setDay] = useState(YEAR);
  const share = Math.min(day / YEAR, 1);
  const round = 2 * Math.PI * ORBIT;
  const angle = (day / YEAR) * 2 * Math.PI - Math.PI / 2;
  const percent = (value: number) => (value >= 1 ? t('Done') : new Intl.NumberFormat(LOCALE, { style: 'percent' }).format(Math.floor(value * 100) / 100));
  return (
    <View style={styles.sweep}>
      <Svg width="100%" height={222} viewBox="0 0 310 236" accessible accessibilityLabel={t('Venus going around the Sun while it slowly spins')}>
        <Circle cx={155} cy={118} r={ORBIT} fill="none" stroke={night.fill} strokeWidth={10} />
        <Circle cx={155} cy={118} r={ORBIT} fill="none" stroke="#6cbcff" strokeWidth={10} strokeLinecap="round" strokeDasharray={[round * share, round + 20]} transform="rotate(-90 155 118)" />
        <Circle cx={155} cy={118} r={34} fill={colors.yellow} />
        <G x={155 + ORBIT * Math.cos(angle)} y={118 + ORBIT * Math.sin(angle)}>
          <Circle r={28} fill={night.ground} />
          <Circle r={24} fill="#ffa24c" />
          <Path d="M-22 -8Q-8 -15 6 -9T23 -6M-23 6Q-8 0 5 7T20 13" fill="none" stroke="#ffd9b2" strokeWidth={5} strokeLinecap="round" />
          {/* Venus spins backwards. */}
          <G rotation={-(day / SPIN) * 360}>
            <Path d="M0 0V-24" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
            <Circle cy={-24} r={5.5} fill={colors.coral} stroke={colors.white} strokeWidth={2.5} />
          </G>
        </G>
      </Svg>
      <View style={styles.pair}>
        <View style={styles.tile} accessible>
          <Text style={styles.tileLabel}>{t('Around the Sun')}</Text>
          <Display style={[styles.tileValue, { color: '#8fceff' }]}>{percent(day / YEAR)}</Display>
        </View>
        <View style={styles.tile} accessible>
          <Text style={styles.tileLabel}>{t('Its own spin')}</Text>
          <Display style={[styles.tileValue, { color: '#ff9c8e' }]}>{percent(day / SPIN)}</Display>
        </View>
      </View>
      <Text style={styles.venusText} accessibilityLiveRegion="polite">
        {day >= SPIN ? t('Day 243: Venus has finally turned around once.') : day >= YEAR ? t('Its year is over, but it still hasn’t finished one spin.') : t('Watch the red dot: which one finishes first?')}
      </Text>
      <Slider label={t('Move the days')} display={t('Day {0}', day)} value={day} max={SPIN} step={1} onChange={setDay} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Nepal: two pennants beside the square flags

function Nepal() {
  return (
    <View style={styles.flags}>
      <Svg width={176} height={210} viewBox="-10 -14 200 238" accessible accessibilityLabel={t('Flag of Nepal: two stacked pennants, a moon above and a sun below')}>
        <Path d="M0 0L158 100H66L166 210H0Z" fill="#dc143c" stroke="#1d3f94" strokeWidth={10} strokeLinejoin="round" />
        <Path d="M22 60A26 26 0 0 0 74 60A29 22 0 0 1 22 60Z" fill="#ffffff" />
        <Path d="M48 129L52.7 140.6L62.5 132.9L60.7 145.3L73.1 143.5L65.4 153.3L77 158L65.4 162.7L73.1 172.5L60.7 170.7L62.5 183.1L52.7 175.4L48 187L43.3 175.4L33.5 183.1L35.3 170.7L22.9 172.5L30.6 162.7L19 158L30.6 153.3L22.9 143.5L35.3 145.3L33.5 132.9L43.3 140.6Z" fill="#ffffff" />
      </Svg>
      <View style={styles.squares}>
        <View style={styles.squareItem} accessible>
          <View style={[styles.square, { backgroundColor: '#da291c' }]}>
            <View style={styles.crossAcross} />
            <View style={styles.crossDown} />
          </View>
          <Text style={styles.small}>{t('Switzerland: square')}</Text>
        </View>
        <View style={styles.squareItem} accessible>
          <View style={[styles.square, styles.vatican]}>
            <View style={styles.vaticanYellow} />
          </View>
          <Text style={styles.small}>{t('Vatican City: square')}</Text>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Blood: who can receive from whom, for plasma and for red cells

const GROUPS = ['0', 'A', 'B', 'AB'] as const;
type Group = (typeof GROUPS)[number];
const antigens = (group: Group) => (group === '0' ? [] : [...group]);
/** Red cells must bring no antigen the patient lacks; plasma must bring no antibody against the patient's own. */
const canGive = (what: 'plasma' | 'cells', from: Group, to: Group) => (what === 'cells' ? antigens(from).every((one) => antigens(to).includes(one)) : antigens(to).every((one) => antigens(from).includes(one)));

function Blood() {
  const [what, setWhat] = useState<'plasma' | 'cells'>('plasma');
  const [from, setFrom] = useState<Group>('AB');
  const name = (group: Group) => (group === '0' ? t('O') : group);
  return (
    <View style={styles.blood}>
      <View style={styles.kinds}>
        {(['plasma', 'cells'] as const).map((kind) => (
          <Pressable key={kind} onPress={() => { haptics.select(); setWhat(kind); }} accessibilityRole="tab" accessibilityState={{ selected: what === kind }} style={[styles.kind, what === kind && styles.kindOn]} testID={`blood-${kind}`}>
            <Text style={[styles.kindText, what === kind && { color: colors.white }]}>{kind === 'plasma' ? t('Plasma') : t('Red cells')}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.bloodLabel}>{t('Donor')}</Text>
      <View style={styles.groupRow}>
        {GROUPS.map((group) => (
          <Pressable key={group} onPress={() => { haptics.select(); setFrom(group); }} accessibilityRole="radio" accessibilityState={{ checked: from === group }} style={[styles.group, { backgroundColor: from === group ? colors.coral : colors.panel }]}>
            <Display style={styles.groupText}>{name(group)}</Display>
          </Pressable>
        ))}
      </View>
      <Text style={styles.bloodLabel}>{t('Who can receive it')}</Text>
      <View style={styles.groupRow}>
        {GROUPS.map((group) => {
          const ok = canGive(what, from, group);
          return (
            <View key={group} style={[styles.group, { backgroundColor: ok ? colors.correct : colors.stone }]} accessible accessibilityLabel={`${name(group)}: ${ok ? t('can receive') : t('cannot receive')}`}>
              <Display style={[styles.groupText, !ok && { color: colors.muted }]}>{name(group)}</Display>
              <Text style={[styles.groupMark, { color: ok ? colors.up : colors.muted }]}>{ok ? '✓' : '×'}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  small: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.muted },
  rail: { position: 'absolute', left: 10, top: 14, bottom: -14, width: 8, borderRadius: 4 },
  stop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  lastStop: { minHeight: 46 },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 6, borderColor: colors.white },
  stopText: { flex: 1 },
  stopLabel: { fontSize: 18, lineHeight: 23 },
  stopMain: { fontSize: 23, lineHeight: 27 },
  spanRow: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 42 },
  span: { overflow: 'hidden', borderRadius: 15, paddingHorizontal: 12, paddingVertical: 6, fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.ink },
  bars: { gap: 14 },
  barRow: { gap: 5 },
  barHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  barLabel: { flexShrink: 1, fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  barMain: { fontFamily: fonts.bodyBlack },
  barValue: { fontSize: 17 },
  barValueMain: { fontSize: 24, lineHeight: 29 },
  barTrack: { height: 20, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.panel },
  bar: { height: '100%', borderRadius: 10 },
  towers: { flexDirection: 'row', gap: 10 },
  towerItem: { flex: 1, gap: 8 },
  towerRoom: { height: TOWER + 32, justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
  tower: { width: '78%', borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  towerValue: { fontSize: 18, lineHeight: 23 },
  towerLabel: { textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 18, color: colors.ink },
  sweep: { gap: 8 },
  sweepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 46, paddingHorizontal: 16, borderRadius: 18 },
  sweepLabel: { fontFamily: fonts.bodyBlack, fontSize: 17 },
  sweepState: { fontFamily: fonts.bodyHeavy, fontSize: 15 },
  sign: { alignItems: 'center', gap: 8 },
  pair: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
  tile: { flex: 1, gap: 2, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 18, backgroundColor: night.raised },
  tileValue: { fontSize: 20, lineHeight: 25, color: night.text },
  tileLabel: { fontFamily: fonts.bodyBold, fontSize: 13.5, lineHeight: 18, color: night.soft },
  choice: { gap: 18, paddingTop: 6 },
  pill: { flex: 1, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  pillShine: { position: 'absolute', top: 11, left: 24, right: 24, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.35)' },
  pillText: { fontSize: 20, color: colors.ink },
  key: { flex: 1, height: 170, borderRadius: 16, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 },
  keyText: { color: colors.ink },
  choiceText: { minHeight: 48, fontFamily: fonts.bodyHeavy, fontSize: 17, lineHeight: 24, color: night.text },
  logbook: { minHeight: 250, padding: 18, paddingLeft: 30, borderRadius: 14, backgroundColor: '#fbf7e6', overflow: 'hidden', gap: 8 },
  ruled: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#c9d8e6' },
  tape: { alignSelf: 'flex-start', marginTop: 6, marginBottom: 10, transform: [{ rotate: '-4deg' }] },
  tapeStrip: { position: 'absolute', left: 38, top: -8, width: 30, height: 86, backgroundColor: 'rgba(255,216,61,0.38)' },
  logText: { fontSize: 21, lineHeight: 27 },
  coverRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  cover: { width: 122, height: 178, borderTopRightRadius: 10, borderBottomRightRadius: 10, backgroundColor: '#ffe6cc', overflow: 'hidden' },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, backgroundColor: '#f08a2b' },
  door: { position: 'absolute', left: 44, top: 46, width: 50, height: 132, backgroundColor: colors.ink },
  doorLight: { position: 'absolute', left: 32, top: 40, width: 22, height: 144, backgroundColor: '#ffffff', transform: [{ skewY: '14deg' }] },
  coverText: { flex: 1, gap: 8 },
  quoteText: { fontSize: 21, lineHeight: 26 },
  page: { gap: 8, padding: 20, paddingTop: 14, borderRadius: 14, backgroundColor: '#fbf7e6' },
  pageMark: { height: 44, fontFamily: fonts.display, fontSize: 72, lineHeight: 80, color: colors.coral },
  pageText: { fontSize: 25, lineHeight: 32 },
  people: { alignItems: 'center' },
  person: { alignSelf: 'stretch', alignItems: 'center', gap: 2, paddingHorizontal: 5, paddingVertical: 12, borderRadius: 18 },
  personRoot: { alignSelf: 'center', paddingHorizontal: 26, backgroundColor: colors.ink },
  personMain: { fontSize: 24, lineHeight: 29, color: colors.white },
  personName: { fontSize: 17, lineHeight: 22, letterSpacing: -0.5 },
  personNote: { textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17, color: colors.muted },
  trunk: { position: 'absolute', top: 40, width: 4, height: 52 },
  branches: { flexDirection: 'row', gap: 10, marginTop: 18 },
  branch: { flex: 1 },
  branchPerson: { alignItems: 'center' },
  across: { position: 'absolute', top: 0, height: 4 },
  stem: { width: 4, height: 18 },
  checklist: { gap: 10 },
  film: { gap: 10, padding: 14, borderRadius: 20 },
  filmHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  filmTitle: { flexShrink: 1, fontSize: 17, lineHeight: 21 },
  ticks: { flexDirection: 'row', marginHorizontal: -8 },
  tick: { flex: 1, alignItems: 'center', gap: 4 },
  tickDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tickText: { fontFamily: fonts.bodyBold, fontSize: 11.5, letterSpacing: -0.2, color: colors.ink },
  strings: { gap: 12 },
  nightHint: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: night.soft },
  neck: { gap: 14, paddingVertical: 14, borderRadius: 20, backgroundColor: '#8a5230', overflow: 'hidden' },
  fret: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: 'rgba(255,230,204,0.45)' },
  course: {},
  stringTouch: { height: 26, justifyContent: 'center' },
  string: { backgroundColor: '#fff3d6' },
  silence: { gap: 14 },
  clock: { fontFamily: fonts.display, fontSize: 64, lineHeight: 76, letterSpacing: -2, color: night.text, fontVariant: ['tabular-nums'] },
  clockTotal: { fontSize: 24, letterSpacing: -0.5, color: night.soft },
  flat: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: night.fill },
  flatFill: { height: '100%', backgroundColor: islands.Music.land },
  venusText: { minHeight: 44, fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: night.text },
  flags: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  squares: { gap: 16, flexShrink: 1 },
  squareItem: { gap: 6 },
  square: { width: 72, height: 72, borderRadius: 6, overflow: 'hidden' },
  crossAcross: { position: 'absolute', left: 14, top: 29, width: 44, height: 14, backgroundColor: colors.white },
  crossDown: { position: 'absolute', left: 29, top: 14, width: 14, height: 44, backgroundColor: colors.white },
  vatican: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  vaticanYellow: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%', backgroundColor: '#ffe000' },
  blood: { gap: 10 },
  kinds: { flexDirection: 'row', gap: 8 },
  kind: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.panel },
  kindOn: { backgroundColor: colors.ink },
  kindText: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.ink },
  bloodLabel: { marginTop: 4, fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.muted },
  groupRow: { flexDirection: 'row', gap: 8 },
  group: { flex: 1, minHeight: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  groupText: { fontSize: 22, lineHeight: 27 },
  groupMark: { fontFamily: fonts.bodyBlack, fontSize: 14, lineHeight: 17 },
});
