import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { haptics } from '@/lib/haptics';
import { LOCALE, t } from '@/lib/translate';
import { Button, Display } from '@/ui/kit';
import { colors, fonts, islands, night } from '@/ui/theme';
import { Slider } from './Slider';

// Drawings made for a single question. Each one is something to move or touch.

const count = (value: number) => new Intl.NumberFormat(LOCALE).format(value);

function Say({ children, dark = true }: { children: ReactNode; dark?: boolean }) {
  return (
    <Text style={[styles.say, { color: dark ? night.text : colors.ink }]} accessibilityLiveRegion="polite">
      {children}
    </Text>
  );
}

// ---------------------------------------------------------------------------------------------
// The "immortal" jellyfish: grow up, get hurt, start again

function Polyp() {
  return (
    <G>
      <Path d="M155 176V118" stroke="#ffb3c8" strokeWidth={12} strokeLinecap="round" />
      <Path d="M155 118Q128 104 122 76M155 118Q144 96 144 66M155 118Q166 96 166 66M155 118Q182 104 188 76" stroke="#ffb3c8" strokeWidth={7} strokeLinecap="round" fill="none" />
      <Circle cx={155} cy={116} r={13} fill={colors.coral} />
      <Ellipse cx={155} cy={180} rx={62} ry={10} fill={night.fill} />
    </G>
  );
}

function Medusa({ grown }: { grown: boolean }) {
  return (
    <G x={155} y={96} scale={grown ? 1 : 0.55}>
      <Path d="M-54 12Q-62 44 -50 78M-30 20Q-36 52 -26 88M0 22Q-6 56 2 94M30 20Q36 52 26 88M54 12Q62 44 50 78" stroke="#a9d7ff" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M-64 12Q-66 -68 0 -68T64 12Q48 24 32 14Q16 26 0 14Q-16 26 -32 14Q-48 24 -64 12Z" fill="#d9edff" opacity={0.92} />
      <Path d="M-20 4Q-30 -34 0 -38Q30 -34 20 4Q0 16 -20 4Z" fill={colors.coral} />
    </G>
  );
}

export function Jellyfish() {
  const [stage, setStage] = useState(2);
  const [life, setLife] = useState(1);
  const grown = stage === 2;
  const says = [t('A polyp again, fixed to the sea floor. Its youngest stage.'), t('A young jellyfish has let go and swims off.'), t('An adult, smaller than a fingernail. Now hurt it.')];
  return (
    <View style={styles.root}>
      <Text style={styles.badge}>{t('Life {0}', life)}</Text>
      <Svg width="100%" height={190} viewBox="0 0 310 196" accessible accessibilityLabel={says[stage]}>
        {stage === 0 ? <Polyp /> : <Medusa grown={grown} />}
      </Svg>
      <Say>{says[stage]}</Say>
      <Button
        tone="white"
        label={grown ? t('Hurt it') : t('Let it grow')}
        onPress={() => {
          setStage(grown ? 0 : stage + 1);
          if (grown) setLife(life + 1);
        }}
        testID="jellyfish"
      />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// A prism: white light fans out into colours

const RAYS = ['#ff5a4f', '#ff9f45', '#ffd83d', '#7ed957', '#4aa8ff', '#a77bff'];

export function Prism() {
  const [spread, setSpread] = useState(70);
  return (
    <View style={styles.root}>
      <Svg width="100%" height={196} viewBox="0 0 310 200" accessible accessibilityLabel={t('A beam of white light entering a prism and leaving as colours')}>
        <Path d="M0 142L124 104" stroke={colors.white} strokeWidth={7} />
        {RAYS.map((color, at) => {
          const lean = (at - 2.5) * (spread / 100);
          const y = 98 + lean * 5;
          const end = 128 + lean * 27;
          return <Path key={color} d={`M184 ${y - 2.6}L312 ${end - 3 - spread * 0.1}V${end + 3 + spread * 0.1}L184 ${y + 2.6}Z`} fill={spread === 0 ? colors.white : color} />;
        })}
        <Path d="M155 30L222 158H88Z" fill={night.raised} stroke="#a9d7ff" strokeWidth={6} strokeLinejoin="round" />
        <Path d="M124 104L184 98" stroke={colors.white} strokeWidth={5} opacity={0.55} />
      </Svg>
      <Say>{spread === 0 ? t('Just white light. The colours are already inside it.') : t('The prism bends each colour a little differently, so they part.')}</Say>
      <Slider label={t('Spread the light')} display={`${spread}%`} value={spread} max={100} step={5} onChange={setSpread} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Two runes slide together into the Bluetooth logo

export function Runes() {
  const [joined, setJoined] = useState(35);
  const apart = (1 - joined / 100) * 78;
  const done = joined === 100;
  return (
    <View style={styles.root}>
      <Svg width="100%" height={196} viewBox="0 0 310 200" accessible accessibilityLabel={t('The runes for H and B sliding together')}>
        <G strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {done && <Rect x={101} y={6} width={108} height={188} rx={52} fill="#2b7bf3" />}
          <G x={155 - apart} y={100}>
            <Path d="M0 -68V68M-34 -34L34 34M34 -34L-34 34" stroke={done ? colors.white : '#6cbcff'} />
          </G>
          <G x={155 + apart} y={100}>
            <Path d="M0 68V-68L34 -34L0 0L34 34L0 68" stroke={done ? colors.white : islands.Technology.land} />
          </G>
        </G>
      </Svg>
      <View style={styles.pair}>
        <Text style={[styles.half, { color: '#8fceff' }]}>{'H · Harald'}</Text>
        <Text style={[styles.half, { color: islands.Technology.land }]}>{'B · Blåtand'}</Text>
      </View>
      <Say>{done ? t('There it is: the logo on your phone is a king’s initials.') : t('Two letters from the Viking alphabet. Push them together.')}</Say>
      <Slider label={t('Join the runes')} display={`${joined}%`} value={joined} max={100} step={5} onChange={setJoined} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// A choir: wake the voices one by one

const SINGERS = ['#ffb3c8', '#ffd83d', '#8ed462', '#6cbcff'];

export function Choir() {
  const [singing, setSinging] = useState<readonly number[]>([1]);
  const names = [t('Soprano'), t('Alto'), t('Tenor'), t('Bass')];
  const all = singing.length === SINGERS.length;
  return (
    <View style={styles.root}>
      <Text style={styles.hint}>{t('Touch the singers.')}</Text>
      <View style={styles.choir}>
        {SINGERS.map((color, at) => {
          const on = singing.includes(at);
          return (
            <Pressable
              key={color}
              accessibilityRole="switch"
              accessibilityLabel={names[at]}
              accessibilityState={{ checked: on }}
              onPress={() => {
                haptics.press();
                setSinging(on ? singing.filter((one) => one !== at) : [...singing, at]);
              }}
              style={styles.singer}
              testID={`singer-${at + 1}`}
            >
              <Svg width="100%" height={118} viewBox="0 0 72 118">
                <Path d="M6 118Q6 78 36 78T66 118Z" fill={on ? color : night.fill} />
                <Circle cx={36} cy={48} r={29} fill={on ? color : night.fill} />
                <Path d={on ? 'M20 42Q25 36 30 42M42 42Q47 36 52 42' : 'M20 42H30M42 42H52'} stroke={colors.ink} strokeWidth={3.5} strokeLinecap="round" fill="none" />
                {on ? <Ellipse cx={36} cy={60} rx={8} ry={10} fill={colors.ink} /> : <Path d="M29 60H43" stroke={colors.ink} strokeWidth={3.5} strokeLinecap="round" />}
                {on && <Path d="M58 22V6L68 3V18" stroke={colors.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
              </Svg>
              <Text style={styles.singerName} numberOfLines={1} adjustsFontSizeToFit>
                {names[at]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.pair}>
        <View style={styles.tile} accessible>
          <Display style={styles.tileValue}>{singing.length}</Display>
          <Text style={styles.tileLabel}>{t('voices')}</Text>
        </View>
        <View style={styles.tile} accessible>
          <Display style={styles.tileValue}>0</Display>
          <Text style={styles.tileLabel}>{t('instruments')}</Text>
        </View>
      </View>
      {all && <Say>{t('A full choir, and still not one instrument.')}</Say>}
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// Climb, and watch the boiling point fall

const EVEREST = 8849;
/** Close to the standard table: 97 °C at 938 m, 83 °C at 5,137 m, about 70 °C on Everest. */
const boilsAt = (metres: number) => Math.round(100 - metres * 0.0034);

export function Boiling() {
  const [height, setHeight] = useState(5137);
  const share = height / EVEREST;
  const x = 24 + share * 176;
  const y = 176 - share * 146;
  const place = height >= EVEREST ? t('The top of Everest. Your tea will never get properly hot.') : height >= 5137 ? t('As high as the top of Mount Ararat, or higher.') : height >= 3917 ? t('As high as the top of Mount Erciyes, or higher.') : height >= 850 ? t('As high as Ankara, or higher.') : t('By the sea: the 100 degrees you know.');
  return (
    <View style={styles.root}>
      <View>
        <Svg width="100%" height={190} viewBox="0 0 310 190" accessible accessibilityLabel={t('Water boils at about {0} °C at {1} metres', boilsAt(height), count(height))}>
          <Path d="M0 186L200 20L310 150V190H0Z" fill={night.fill} />
          <Path d="M200 20L158 55L178 62L194 50L212 66L232 58Z" fill={colors.white} />
          <Path d={`M24 176L${x} ${y}`} stroke={colors.coral} strokeWidth={6} strokeLinecap="round" />
          <Circle cx={x} cy={y} r={11} fill={colors.coral} stroke={colors.white} strokeWidth={4} />
        </Svg>
        <View style={styles.boil} pointerEvents="none">
          <Display style={styles.boilValue}>≈ {boilsAt(height)} °C</Display>
          <Text style={styles.tileLabel}>{t('water boils')}</Text>
        </View>
      </View>
      <Say>{place}</Say>
      <Slider label={t('Climb')} display={`${count(height)} m`} value={height} max={EVEREST} step={50} onChange={setHeight} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// A clay tablet: every touch presses a wedge

type Wedge = { x: number; y: number; turn: number };
const TURNS = [0, -90, 0, 45];
const WRITTEN: readonly Wedge[] = [
  { x: 44, y: 40, turn: -90 }, { x: 78, y: 40, turn: 0 }, { x: 96, y: 40, turn: 0 }, { x: 136, y: 42, turn: 45 }, { x: 172, y: 40, turn: -90 },
  { x: 48, y: 92, turn: 0 }, { x: 66, y: 92, turn: 0 }, { x: 104, y: 92, turn: -90 }, { x: 146, y: 92, turn: 0 },
];
const MOST = 60;

export function Tablet() {
  const [marks, setMarks] = useState(WRITTEN);
  const mine = marks.length - WRITTEN.length;
  return (
    <View style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Press a wedge into the clay')}
        onPress={(event) => {
          const { locationX, locationY } = event.nativeEvent;
          haptics.press();
          setMarks((now) => (now.length >= MOST ? now : [...now, { x: locationX, y: locationY, turn: TURNS[now.length % TURNS.length]! }]));
        }}
        style={styles.clay}
        testID="tablet"
      >
        <Svg width="100%" height="100%" pointerEvents="none">
          {marks.map((mark, at) => (
            <G key={at} x={mark.x} y={mark.y} rotation={mark.turn}>
              <Path d="M-9 -13H9L2.5 -1L1.5 20H-1.5L-2.5 -1Z" fill="#7d5a35" />
              <Path d="M-9 -13H9L0 -5Z" fill="#5d4022" />
            </G>
          ))}
        </Svg>
      </Pressable>
      <View style={styles.tabletFoot}>
        <Text style={[styles.say, styles.grow, { minHeight: 0, color: colors.ink }]} accessibilityLiveRegion="polite">
          {mine === 0 ? t('Touch the clay: each touch is one press of the reed.') : t('Presses of the reed: {0}', mine)}
        </Text>
        {mine > 0 && (
          <Pressable onPress={() => setMarks(WRITTEN)} accessibilityRole="button" hitSlop={10}>
            <Text style={styles.smooth}>{t('Smooth it')}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------------------------
// The wooden nose: it grows with every lie

const LIES = 5;

export function Nose() {
  const [lies, setLies] = useState(1);
  const full = lies === LIES;
  const length = 20 + lies * 27;
  return (
    <View style={styles.root}>
      <Svg width="100%" height={176} viewBox="0 0 310 180" accessible accessibilityLabel={t('A wooden puppet whose nose has grown {0} times', lies)}>
        <Path d={`M118 98H${118 + length}`} stroke="#c98d4b" strokeWidth={17} strokeLinecap="round" />
        {lies > 2 && <Path d={`M${112 + length * 0.7} 92q8 -26 24 -26q-2 18 -24 26Z`} fill={colors.lime} />}
        {full && <Path d={`M${108 + length} 92q-4 -22 -20 -26q0 18 20 26Z`} fill="#6fc043" />}
        <Circle cx={76} cy={100} r={58} fill="#e6b06c" />
        <Path d="M20 78Q24 26 76 26T132 78Q76 60 20 78Z" fill={islands.Books.hill} />
        <Path d="M96 30Q104 6 122 4Q120 24 106 36Z" fill={colors.coral} />
        <Circle cx={66} cy={92} r={7} fill={colors.ink} />
        <Circle cx={98} cy={92} r={7} fill={colors.ink} />
        <Path d={full ? 'M60 132Q78 118 98 132' : 'M60 124Q78 138 98 124'} stroke={colors.ink} strokeWidth={5} strokeLinecap="round" fill="none" />
      </Svg>
      <Say dark={false}>{full ? t('Too long for the door. In the book, the Fairy calls a flock of woodpeckers to peck it short.') : lies === 0 ? t('Short again, for now.') : t('Lies so far: {0}', lies)}</Say>
      <Button tone="ink" label={full ? t('Call the woodpeckers') : t('Tell a lie')} onPress={() => setLies(full ? 0 : lies + 1)} testID="nose" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  say: { minHeight: 44, fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  grow: { flex: 1 },
  hint: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: night.soft },
  badge: { alignSelf: 'flex-start', overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 15, backgroundColor: night.raised, fontFamily: fonts.bodyHeavy, fontSize: 14, color: night.text },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1, textAlign: 'center', fontFamily: fonts.bodyBlack, fontSize: 16 },
  choir: { flexDirection: 'row', gap: 8 },
  singer: { flex: 1, alignItems: 'center', gap: 6 },
  singerName: { fontFamily: fonts.bodyHeavy, fontSize: 13, color: night.text },
  tile: { flex: 1, gap: 2, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 18, backgroundColor: night.raised },
  tileValue: { fontSize: 24, lineHeight: 29, color: night.text },
  tileLabel: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 18, color: night.soft },
  boil: { position: 'absolute', left: 0, top: 0 },
  boilValue: { fontSize: 32, lineHeight: 38, color: night.text },
  clay: { height: 184, borderRadius: 26, overflow: 'hidden', backgroundColor: '#c99b66', borderBottomWidth: 8, borderColor: '#a97b48' },
  tabletFoot: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  smooth: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.ink, textDecorationLine: 'underline' },
});
