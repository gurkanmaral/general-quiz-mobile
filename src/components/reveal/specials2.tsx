import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { haptics } from '@/lib/haptics';
import { t } from '@/lib/translate';
import { Display } from '@/ui/kit';
import { colors, fonts, islands, night } from '@/ui/theme';
import { Slider } from './Slider';

// The second set of drawings made for a single question. Each one is something to move or touch.

const DEEP = '#0a1c30';

function Say({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.say} accessibilityLiveRegion="polite">
      {children}
    </Text>
  );
}

// ---------------------------------------------------------------------------------------------
// The pantry: leave it alone and see what is still good

type Spot = readonly [x: number, y: number, r: number];

function Mould({ spots }: { spots: readonly Spot[] }) {
  return spots.map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill="#5f8f4e" />);
}

export function Pantry() {
  const [step, setStep] = useState(1);
  const waits = [t('Today'), t('1 week'), t('2 months'), t('1 year'), t('Thousands of years')];
  const says = [t('Everything is fresh today. Now let time pass.'), t('The bread is mouldy already.'), t('The open cheese has gone too.'), t('The butter has turned. Only one thing is left.'), t('The honey can still be eaten.')];
  return (
    <View style={styles.root}>
      <Svg width="100%" height={218} viewBox="0 0 318 224" accessible accessibilityLabel={t('Bread, cheese, butter and honey on two shelves')}>
        <Rect x={6} y={100} width={306} height={10} rx={5} fill={night.fill} />
        <Rect x={6} y={212} width={306} height={10} rx={5} fill={night.fill} />
        <Path d="M34 98V60Q24 40 46 34H104Q128 40 116 60V98Z" fill="#ffb974" />
        <Path d="M44 90V60Q38 48 50 44H100Q112 48 106 60V90Z" fill="#ffe6cc" />
        {step >= 1 && <Mould spots={[[58, 60, 7], [82, 54, 9], [94, 76, 8], [66, 80, 6]]} />}
        <Path d="M186 98V66L288 46V98Z" fill={colors.yellow} />
        <Path d="M186 66L288 46V60L186 78Z" fill="#ffe98a" />
        <Circle cx={212} cy={88} r={5} fill="#dcb400" />
        <Circle cx={262} cy={82} r={7} fill="#dcb400" />
        {step >= 2 && <Mould spots={[[204, 76, 7], [240, 72, 9], [276, 66, 7], [236, 92, 6]]} />}
        <Rect x={34} y={172} width={92} height={38} rx={8} fill="#fff3b0" />
        <Rect x={34} y={172} width={34} height={38} rx={8} fill="#a9d7ff" />
        {step >= 3 && <Mould spots={[[84, 184, 7], [104, 196, 8], [116, 180, 5]]} />}
        <Rect x={204} y={138} width={66} height={12} rx={6} fill={colors.coral} />
        <Rect x={196} y={150} width={82} height={60} rx={16} fill={islands.Books.land} />
        <Rect x={204} y={166} width={66} height={26} rx={8} fill={colors.white} />
        <SvgText x={237} y={185} textAnchor="middle" fill={colors.ink} fontFamily={fonts.display} fontSize={16}>
          {t('HONEY')}
        </SvgText>
      </Svg>
      <Slider label={t('Let it wait')} display={waits[step]!} value={step} max={4} step={1} onChange={setStep} />
      <Say>{says[step]}</Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Around the world: London to London, by the timetable in the book

const TRIP = 80;
const onRing = (day: number) => {
  const angle = (day / TRIP) * 2 * Math.PI - Math.PI / 2;
  return { x: 159 + 96 * Math.cos(angle), y: 104 + 70 * Math.sin(angle) };
};

type Stop = { name: string; day: number; dx: number; dy: number; anchor: 'start' | 'middle' | 'end' };

export function Route() {
  const [day, setDay] = useState(30);
  const stops: readonly Stop[] = [
    { name: t('London'), day: 0, dx: 0, dy: -14, anchor: 'middle' },
    { name: t('Suez'), day: 7, dx: 12, dy: -6, anchor: 'start' },
    { name: t('Bombay'), day: 20, dx: 14, dy: 2, anchor: 'start' },
    { name: t('Calcutta'), day: 23, dx: 14, dy: 14, anchor: 'start' },
    { name: t('Hong Kong'), day: 36, dx: 10, dy: 24, anchor: 'start' },
    { name: t('Yokohama'), day: 42, dx: -10, dy: 26, anchor: 'end' },
    { name: t('San Francisco'), day: 64, dx: 16, dy: 2, anchor: 'start' },
    { name: t('New York'), day: 71, dx: -12, dy: -8, anchor: 'end' },
  ];
  const last = stops.filter((stop) => stop.day <= day).at(-1)!;
  const next = stops.find((stop) => stop.day > day) ?? { ...stops[0]!, day: TRIP };
  const here = onRing(day);
  const done = Array.from({ length: day + 1 }, (_, at) => onRing(at)).map((point, at) => `${at ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join('');
  return (
    <View style={styles.root}>
      <Svg width="100%" height={204} viewBox="0 0 318 204" accessible accessibilityLabel={t('A route around the world: {0}', stops.map((stop) => stop.name).join(', '))}>
        <Ellipse cx={159} cy={104} rx={96} ry={70} fill="none" stroke={night.fill} strokeWidth={8} />
        {day > 0 && <Path d={done} fill="none" stroke={islands.Books.land} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
        {stops.map((stop) => {
          const at = onRing(stop.day);
          return (
            <G key={stop.day}>
              <Circle cx={at.x} cy={at.y} r={7} fill={night.ground} stroke={colors.white} strokeWidth={3} />
              <SvgText x={at.x + stop.dx} y={at.y + stop.dy} textAnchor={stop.anchor} fill={colors.white} fontFamily={fonts.bodyHeavy} fontSize={12.5}>
                {stop.name}
              </SvgText>
            </G>
          );
        })}
        <G x={here.x} y={here.y}>
          <Circle r={13} fill={colors.coral} stroke={colors.white} strokeWidth={3} />
          <G rotation={(day / TRIP) * 360}>
            <Path d="M-5 0H5M1 -4L5 0L1 4" stroke={colors.white} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </G>
        </G>
      </Svg>
      <Slider label={t('Set off')} display={t('Day {0}', day)} value={day} max={TRIP} step={1} onChange={setDay} />
      <Say>
        {day === TRIP
          ? t('He thought he was late. But travelling east all the way had won him a day!')
          : day === last.day
            ? t('Here: {0}. Next stop: {1}.', last.name, next.name)
            : t('Behind: {0}. Next stop: {1}, days to go: {2}.', last.name, next.name, next.day - day)}
      </Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// The saxophone: brass body, wooden family

export function Sax() {
  const [picked, setPicked] = useState<number | null>(null);
  const items = [
    { label: t('Its body'), color: colors.yellow, result: t('Then the saxophone would sit with the trumpet. It does not.') },
    { label: t('Its sound'), color: islands.Music.land, result: t('Yes: a thin vibrating reed makes the sound, just as in a clarinet.') },
  ];
  return (
    <View style={styles.root}>
      <Svg width="100%" height={150} viewBox="0 0 318 150" accessible accessibilityLabel={t('A saxophone with its reed marked')}>
        <Path d="M122 22Q112 14 100 20" fill="none" stroke={islands.Music.land} strokeWidth={9} strokeLinecap="round" />
        <Path d="M122 24Q136 32 138 52L146 104Q150 132 176 130Q200 127 202 96" fill="none" stroke={colors.yellow} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M184 98Q196 82 228 74Q222 98 212 106Z" fill={colors.yellow} stroke={colors.yellow} strokeWidth={8} strokeLinejoin="round" />
        <Circle cx={138} cy={58} r={5} fill={night.ground} />
        <Circle cx={141} cy={76} r={5} fill={night.ground} />
        <Circle cx={144} cy={94} r={5} fill={night.ground} />
        <SvgText x={88} y={26} textAnchor="end" fill={islands.Music.land} fontFamily={fonts.bodyHeavy} fontSize={15}>
          {t('reed')}
        </SvgText>
      </Svg>
      <Display style={styles.ask}>{t('What decides an instrument’s family?')}</Display>
      <View style={styles.row}>
        {items.map((item, at) => (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            accessibilityState={{ selected: picked === at }}
            onPress={() => {
              haptics.press();
              setPicked(at);
            }}
            style={({ pressed }) => [styles.pill, { backgroundColor: item.color, borderColor: picked === at ? colors.white : 'transparent', opacity: pressed ? 0.7 : 1 }]}
            testID={`sax-${at + 1}`}
          >
            <Display style={styles.pillText}>{item.label}</Display>
          </Pressable>
        ))}
      </View>
      <Say>{picked === null ? t('Touch one.') : items[picked]!.result}</Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Cold: the particles slow down until there is nothing left to slow

const ROOM = 293;

export function Particles() {
  const [kelvin, setKelvin] = useState(ROOM);
  const celsius = kelvin - 273;
  const hue = kelvin < 25 ? '#cfe9ff' : kelvin < 190 ? '#6cbcff' : '#ff9c8e';
  const reach = 34 * Math.sqrt(kelvin / ROOM);
  const level = Math.max(6, (152 * kelvin) / ROOM);
  const say =
    celsius <= -272
      ? t('The last stop. Nothing is colder, and nobody has quite reached it.')
      : celsius <= -250
        ? t('Almost as cold as empty space, at about −270 °C.')
        : celsius <= -196
          ? t('Nitrogen is a liquid now, and that is most of the air you breathe.')
          : celsius < -89
            ? t('Colder than Antarctica’s record of −89.2 °C.')
            : celsius <= 0
              ? t('Water has frozen. The particles are slowing down.')
              : t('A mild day. Every particle is trembling fast.');
  const display = kelvin === 0 ? t('−273.15 °C') : `${celsius < 0 ? '−' : ''}${Math.abs(celsius)} °C`;
  return (
    <View style={styles.root}>
      <Svg width="100%" height={210} viewBox="0 0 318 210" accessible accessibilityLabel={t('Particles trembling less and less as it gets colder, and a thermometer')}>
        <Rect x={4} y={4} width={244} height={202} rx={26} fill={night.raised} />
        {Array.from({ length: 20 }, (_, at) => {
          const x = 34 + (at % 5) * 46;
          const y = 32 + Math.floor(at / 5) * 48;
          const dx = (reach / 2) * Math.cos(at * 2.4);
          const dy = (reach / 2) * Math.sin(at * 2.4);
          return (
            <G key={at}>
              {kelvin > 0 && <Path d={`M${x - dx} ${y - dy}L${x + dx} ${y + dy}`} stroke={hue} strokeWidth={16} strokeLinecap="round" opacity={0.35} />}
              <Circle cx={x} cy={y} r={9} fill={hue} />
            </G>
          );
        })}
        <Rect x={274} y={8} width={22} height={170} rx={11} fill={night.raised} />
        <Rect x={278} y={172 - level} width={14} height={level} rx={kelvin < 25 ? 3 : 7} fill={hue} />
        <Circle cx={285} cy={186} r={20} fill={hue} />
      </Svg>
      <Slider label={t('Cool it down')} display={display} value={kelvin} max={ROOM} step={1} onChange={setKelvin} />
      <Say>{say}</Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// The Eiffel Tower: warm iron grows

const HOT = 40;

export function EiffelTower() {
  const [degrees, setDegrees] = useState(30);
  const share = degrees / HOT;
  return (
    <View style={styles.root}>
      <Svg width="100%" height={212} viewBox="0 0 318 212" accessible accessibilityLabel={t('The Eiffel Tower growing taller and leaning away from the sun as it warms up')}>
        <Path d="M20 206H298" stroke={night.fill} strokeWidth={8} strokeLinecap="round" />
        <Path d="M24 30H130" stroke="#cfe9ff" strokeWidth={2} strokeDasharray={[5, 6]} />
        <SvgText x={24} y={22} fill="#cfe9ff" fontFamily={fonts.bodyHeavy} fontSize={13}>
          {t('in winter')}
        </SvgText>
        <Circle cx={272} cy={46} r={16 + 14 * share} fill={colors.yellow} />
        <G transform={`translate(159 202) skewX(${6 * share}) scale(${1 + 0.02 * share} ${0.977 + 0.115 * share})`}>
          <Path d="M-54 0Q-22 -56 -9 -176H9Q22 -56 54 0H32Q0 -46 -32 0Z" fill={islands.Books.land} />
          <Path d="M-36 -44H36M-22 -88H22" stroke={night.ground} strokeWidth={6} />
          <Path d="M0 -174V-176" stroke={islands.Books.land} strokeWidth={8} strokeLinecap="round" />
        </G>
      </Svg>
      <Slider label={t('Warm the air')} display={`${degrees} °C`} value={degrees} max={HOT} step={1} onChange={setDegrees} />
      <Say>{degrees === 0 ? t('0 °C: the tower at its winter height.') : t('The iron swells and the tower grows. The top leans away from the sun.')}</Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Helium: match the mystery line in sunlight. The strip shows 580 to 600 nanometres.

const lineAt = (nanometres: number) => 4 + (nanometres - 580) * 15.5 - 4;

export function Spectrum() {
  const [picked, setPicked] = useState(1);
  const elements = [
    { name: t('Hydrogen'), lines: [], say: t('No line in this range. It is not hydrogen.') },
    { name: t('Sodium'), lines: [589, 589.6], say: t('Very close, but no match. Astronomers thought of sodium first too.') },
    { name: t('Helium'), lines: [587.5], say: t('A perfect match! But back then nobody on Earth knew this element.') },
  ];
  const element = elements[picked]!;
  return (
    <View style={styles.root}>
      <Text style={styles.strip}>{t('The mystery line in sunlight')}</Text>
      <Svg width="100%" height={62} viewBox="0 0 318 62" accessible accessibilityLabel={t('One yellow line')}>
        <Rect x={0} y={0} width={318} height={62} rx={14} fill={DEEP} />
        <Rect x={lineAt(587.5)} y={0} width={8} height={62} fill={colors.yellow} />
      </Svg>
      <Text style={styles.strip}>{t('Lines of {0}', element.name)}</Text>
      <Svg width="100%" height={62} viewBox="0 0 318 62" accessible accessibilityLabel={element.say}>
        <Rect x={0} y={0} width={318} height={62} rx={14} fill={DEEP} />
        {element.lines.map((line) => (
          <Rect key={line} x={lineAt(line)} y={0} width={8} height={62} fill={picked === 2 ? colors.yellow : islands.Books.land} />
        ))}
      </Svg>
      <Text style={styles.strip}>{t('Which element fits?')}</Text>
      <View style={styles.row}>
        {elements.map((one, at) => (
          <Pressable
            key={one.name}
            accessibilityRole="button"
            accessibilityState={{ selected: picked === at }}
            onPress={() => {
              if (at === 2) haptics.correct();
              else haptics.select();
              setPicked(at);
            }}
            style={[styles.element, picked === at && { backgroundColor: colors.white }]}
            testID={`element-${at + 1}`}
          >
            <Text style={[styles.elementText, picked === at && { color: colors.ink }]} numberOfLines={1} adjustsFontSizeToFit>
              {one.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <Say>{element.say}</Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// A QR code: pour oil over it until it gives up

const CODE = [
  '111111101111101111111',
  '100000101101101000001',
  '101110100111001011101',
  '101110100101101011101',
  '101110101000101011101',
  '100000101010001000001',
  '111111101010101111111',
  '000000001111000000000',
  '111001101111111110011',
  '111010011000000001100',
  '110110100010001001001',
  '011111000100100011011',
  '011001111100001001110',
  '000000001111011101100',
  '111111100001110110001',
  '100000101111011100000',
  '101110100111111111001',
  '101110100100000001100',
  '101110101010001001011',
  '100000101110100010000',
  '111111101100001001101',
];
const MODULE = 8;
const CODE_PATH = CODE.flatMap((row, y) => [...row].flatMap((bit, x) => (bit === '1' ? [`M${75 + x * MODULE} ${14 + y * MODULE}h${MODULE}v${MODULE}h-${MODULE}Z`] : []))).join('');
/** The toughest level of error correction restores about 30%. */
const READABLE = 30;

export function QrCode() {
  const [oil, setOil] = useState(20);
  const reads = oil <= READABLE;
  return (
    <View style={styles.root}>
      <Svg width="100%" height={196} viewBox="0 0 318 196" accessible accessibilityLabel={t('A QR code with an oil stain')}>
        <Rect x={61} y={0} width={196} height={196} rx={18} fill={colors.white} />
        <Path d={CODE_PATH} fill={colors.ink} />
        {oil > 0 && (
          <G x={212} y={150} scale={Math.sqrt((oil / 50) * 2.6)}>
            <Path d="M0 -40Q26 -44 36 -20Q56 -6 38 16Q36 42 8 38Q-16 52 -32 28Q-52 14 -38 -10Q-34 -40 0 -40Z" fill="#7a4a1c" />
          </G>
        )}
      </Svg>
      <Text style={[styles.badge, { backgroundColor: reads ? colors.lime : '#ff9c8e' }]}>{reads ? t('It scans') : t('It won’t scan')}</Text>
      <Slider label={t('Pour oil')} display={`${oil}%`} value={oil} max={50} step={1} onChange={setOil} />
      <Say>{oil === 0 ? t('Spotless. It won’t stay that way in a factory, so pour some oil.') : reads ? t('Spare data hidden in the code works out what is missing.') : t('That is too much. The spare data can’t make up for it.')}</Say>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Two fingerprints: whose is whose?

function Print({ mirrored }: { mirrored: boolean }) {
  return (
    <Svg width="100%" height={150} viewBox="0 0 140 170">
      {Array.from({ length: 8 }, (_, at) => {
        const r = 9 + at * 8;
        const lean = mirrored ? 1 : -1;
        return <Path key={at} d={`M${70 - r * 0.82} ${118 + r * 0.62}Q${70 - r * 1.02} ${96 - r * 0.98} ${70 + lean * r * 0.12} ${96 - r * 0.96}Q${70 + r * 1.06} ${96 - r * 0.86} ${70 + r * 0.82} ${118 + r * 0.5}`} fill="none" stroke={colors.ink} strokeWidth={3.4} strokeLinecap="round" />;
      })}
      <Path d="M66 112Q70 94 74 110" fill="none" stroke={colors.ink} strokeWidth={3.4} strokeLinecap="round" />
    </Svg>
  );
}

export function Prints() {
  const [picked, setPicked] = useState<number | null>(null);
  const names = [t('Koala'), t('Human')];
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {names.map((name, at) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={picked === null ? t('Fingerprint {0}', at + 1) : name}
            accessibilityState={{ selected: picked === at }}
            onPress={() => {
              if (at === 0) haptics.correct();
              else haptics.tap();
              setPicked(at);
            }}
            style={[styles.print, { borderColor: picked === null ? colors.white : at === 0 ? colors.lime : picked === 1 ? colors.coral : colors.white }]}
            testID={`print-${at + 1}`}
          >
            <Print mirrored={at === 1} />
            <Display style={styles.printName}>{picked === null ? '?' : name}</Display>
          </Pressable>
        ))}
      </View>
      <Say>{picked === null ? t('Which one is the koala’s? Touch it.') : picked === 0 ? t('You got it! Both have the same loops and whorls.') : t('That is a human print. An easy mistake to make.')}</Say>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  say: { minHeight: 44, fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: night.text },
  strip: { fontFamily: fonts.bodyHeavy, fontSize: 14, lineHeight: 18, color: night.soft },
  row: { flexDirection: 'row', gap: 10 },
  ask: { fontSize: 19, lineHeight: 24, letterSpacing: -0.4, color: night.text },
  pill: { flex: 1, minHeight: 84, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderRadius: 42, borderWidth: 4 },
  pillText: { fontSize: 21, lineHeight: 26, letterSpacing: -0.5, textAlign: 'center' },
  element: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderRadius: 24, backgroundColor: night.raised },
  elementText: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: night.text },
  badge: { alignSelf: 'center', overflow: 'hidden', paddingHorizontal: 16, paddingVertical: 5, borderRadius: 16, fontFamily: fonts.bodyBlack, fontSize: 16, lineHeight: 22, color: colors.ink },
  print: { flex: 1, alignItems: 'center', gap: 4, paddingTop: 6, paddingBottom: 10, borderRadius: 30, borderWidth: 5, backgroundColor: colors.white },
  printName: { fontSize: 18, lineHeight: 23 },
});
