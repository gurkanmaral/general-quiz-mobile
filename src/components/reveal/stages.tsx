import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { haptics } from '@/lib/haptics';
import { LOCALE, t } from '@/lib/translate';
import { Button } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import { Slider } from './Slider';
import { Stage, type StageName, type StageValues } from './Stage';
import { Steps } from './Steps';

// What each illustrated scene does when it is touched. The drawings themselves are in stageArt.json.

type Values = StageValues & { /** What happens at this step. */ say: string };
type Scene = {
  label: string;
  /** Where it opens. */
  start: number;
  control:
    | { kind: 'tap'; labels: readonly string[] }
    | { kind: 'steps'; labels: readonly string[] }
    | { kind: 'slide'; label: string; min: number; max: number; step?: number; display: (at: number) => string };
  values: (at: number) => Values;
};

const number = (value: number, digits = 0) => new Intl.NumberFormat(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
const px = (value: number) => `${value.toFixed(1)}px`;
/** One value per item, e.g. `each(3, 'a', …)` gives a0, a1 and a2. */
const each = (count: number, name: string, value: (at: number) => string | number | boolean) => Object.fromEntries(Array.from({ length: count }, (_, at) => [`${name}${at}`, value(at)]));
const on = (condition: boolean) => (condition ? 1 : 0);

const EVEREST = 8849;
const TRENCH = 10935;

const SCENES: Record<StageName, () => Scene> = {
  abba: () => ({
    label: t('Four letters on a stage, with a singer under each'),
    start: 0,
    control: { kind: 'tap', labels: [t('Call one more'), t('Call one more'), t('Call the last one'), t('Make the logo'), t('Start again')] },
    values: (at) => ({
      say: [t('A: Agnetha Fältskog.'), t('B: Björn Ulvaeus.'), t('The second B: Benny Andersson.'), t('The last A: Anni-Frid Lyngstad. All four!'), t('In the logo the first B turned round. It has been that way since 1976.')][at]!,
      flip: at === 4 ? 'scaleX(-1)' : 'scaleX(1)',
      ...each(4, 'l', (n) => on(at >= n)),
      ...each(4, 'd', (n) => on(at < n)),
      ...each(4, 'c', (n) => (at >= n ? '#ffe07a' : '#54318a')),
    }),
  }),
  didgeridoo: () => ({
    label: t('Termites hollowing out a log that has been cut open'),
    start: 46,
    control: { kind: 'slide', label: t('Let the termites work'), min: 0, max: 100, display: (at) => (at === 100 ? t('Ready') : t('{0}% hollow', at)) },
    values: (at) => ({
      hw: Math.max(12, 2.6 * at),
      tx: 36 + 2.32 * at,
      ta: on(at < 100),
      wa: on(at === 100),
      say: at < 5 ? t('A fresh eucalyptus branch. Solid inside, and silent.') : at < 60 ? t('The termites eat the dead wood in the middle and leave the living shell.') : at < 100 ? t('The tube is nearly empty. A maker knocks on the tree and can hear it.') : t('Vooooom! Ready to play.'),
    }),
  }),
  balloon: () => ({
    label: t('A black-and-white film frame: a man playing with a balloon globe'),
    start: 0,
    control: { kind: 'tap', labels: [t('Bounce the world'), t('Once more'), t('Even higher'), t('New balloon')] },
    values: (at) => ({
      w0: t('POP!'),
      say: [t('In the film a dictator dances with a balloon of the world.'), t('The world is his toy, or so he thinks.'), t('Careful, it is only a balloon.'), t('It burst. Chaplin said it all without a word.')][at]!,
      gy: ['translate(0px,8px)', 'translate(-52px,-34px)', 'translate(50px,-46px)', 'translate(0px,8px)'][at]!,
      hop: ['translateY(0px)', 'translate(-14px,-8px)', 'translate(14px,-14px)', 'translateY(0px)'][at]!,
      ga: on(at < 3),
      pa: on(at === 3),
      ps: at === 3 ? 'scale(1)' : 'scale(0.2)',
    }),
  }),
  rain: () => ({
    label: t('A rain gauge in the Atacama Desert'),
    start: 18,
    control: { kind: 'slide', label: t('Let the years pass'), min: 1, max: 50, display: (at) => (at === 1 ? t('1 year') : t('{0} years', at)) },
    values: (at) => {
      const rain = at * 0.76;
      const height = Math.max(3, rain * 1.6);
      const angle = (Math.PI * ((at * 7) % 50)) / 50;
      return {
        wh: height,
        wy: 166 - height,
        sx: 180 - 140 * Math.cos(angle),
        sy: 110 - 66 * Math.sin(angle),
        sky: at % 6 === 5 ? '#ffd29a' : at % 2 ? '#a9dcff' : '#8fd3ff',
        say:
          at === 1
            ? t('All the rain that falls on Arica in a year: not even 1 millimetre.')
            : at < 20
              ? t('The rain of {0} years: {1} millimetres. Clouds pass, nothing falls.', at, number(rain))
              : at < 50
                ? t('{0} centimetres in {1} years. It could not fill a glass.', number(rain / 10, 1), at)
                : t('Half a century, and the water is still not 4 centimetres deep.'),
      };
    },
  }),
  memed: () => ({
    label: t('Memed on horseback in the Taurus Mountains, a hawk above him'),
    start: 1,
    control: { kind: 'tap', labels: [t('Second book'), t('Third book'), t('Fourth book'), t('Read it again')] },
    values: (at) => ({
      say: [t('1955: Memed runs from his village to the mountains.'), t('In the second book the villagers burn the thistles against the landlords.'), t('In the third his name travels ahead of him.'), t('1987: four books, done. It took 32 years.')][at]!,
      m: ['translate(84px,254px)', 'translate(150px,224px)', 'translate(214px,190px)', 'translate(156px,82px) scale(.62)'][at]!,
      ...each(4, 'r', (n) => (3 - n <= at ? 'translateY(0px)' : 'translateY(240px)')),
    }),
  }),
  wilhelm: () => ({
    label: t('A man screaming in three different films, with the same sound wave below'),
    start: 0,
    control: { kind: 'steps', labels: ['1951', '1953', '1977'] },
    values: (at) => ({
      say: [t('Distant Drums: an alligator in a swamp. The scream was recorded for this.'), t('Feather River: Private Wilhelm takes an arrow. That is where the name comes from.'), t('Star Wars: a soldier falls into a chasm. Same wave, because it is the same recording.')][at]!,
      ...each(3, 'a', (n) => on(at === n)),
    }),
  }),
  capitals: () => ({
    label: t('Three capitals on a map of South Africa'),
    start: 0,
    control: { kind: 'steps', labels: [t('Government'), t('Parliament'), t('Court')] },
    values: (at) => ({
      say: [t('Pretoria: the president and the ministers work here.'), t('Cape Town: laws are voted on here, about 1,300 km from Pretoria as the crow flies.'), t('Bloemfontein: the Supreme Court of Appeal, in between the two.')][at]!,
      ...each(3, 'a', (n) => on(at === n)),
      ...each(3, 'b', (n) => (at === n ? 'scale(1)' : 'scale(0)')),
    }),
  }),
  mercury: () => ({
    label: t('Mercury in a dish, rippling or frozen, and a thermometer'),
    start: 21,
    control: { kind: 'slide', label: t('Temperature'), min: -60, max: 30, display: (at) => `${number(at)} °C` },
    values: (at) => {
      const y = (degrees: number) => 206 - (degrees + 60) * 1.8;
      const liquid = at >= -38;
      return {
        ty: y(at),
        th: 232 - y(at),
        my: y(-39),
        mt: y(-39) + 5,
        li: on(liquid),
        so: on(!liquid),
        fr: on(at < 0),
        bg: !liquid ? '#244f86' : at < 0 ? '#2f78b0' : '#e08a5a',
        say: !liquid ? t('Frozen. Now it is a solid metal you could hammer.') : at < 0 ? t('Water froze long ago, mercury still flows.') : at < 18 ? t('A cool day. Mercury doesn’t mind.') : t('Room temperature. A metal, yet it pours out of the glass.'),
      };
    },
  }),
  crusoe: () => ({
    label: t('Crusoe on the beach, cutting notches in his calendar post'),
    start: 3,
    control: { kind: 'tap', labels: [t('On to Tuesday'), t('On to Wednesday'), t('On to Thursday'), t('On to Friday'), t('Start the week again')] },
    values: (at) => ({
      say: [t('Monday. One notch in the post, alone again.'), t('Tuesday. Another notch.'), t('Wednesday. Goats, a parrot, silence.'), t('Thursday. Nobody has come for years.'), t('Friday! Someone came, and the day gave him his name.')][at]!,
      w0: t('Mon'),
      w1: t('Tue'),
      w2: t('Wed'),
      w3: t('Thu'),
      w4: t('Fri'),
      dk: '#4a3218',
      sky: ['#8fd8ff', '#a5e0ff', '#9ad4f5', '#ffcf9a', '#ffd76e'][at]!,
      sun: `translate(${90 + at * 52}px,${[84, 58, 46, 58, 80][at]}px)`,
      fa: on(at === 4),
      fx: at === 4 ? 'translateX(0px)' : 'translateX(130px)',
      ...each(5, 'n', (n) => on(at >= n)),
    }),
  }),
  violin: () => ({
    label: t('A violin seen from the front, from the back, and played'),
    start: 2,
    control: { kind: 'steps', labels: [t('Front'), t('Back side'), t('Play it')] },
    values: (at) => ({
      w0: t('Spruce'),
      w1: t('Maple'),
      say: [t('The front is spruce: light and springy, it makes the sound bigger. Most of it came from high mountain forests.'), t('The back is maple. The flames are not paint, they are the wood’s own pattern.'), t('About 500 of his violins survive. Some are still played in concerts.')][at]!,
      fo: on(at !== 1),
      bo: on(at === 1),
      fo2: on(at === 0),
      fs: at === 1 ? 'scaleX(0)' : 'scaleX(1)',
      bs: at === 1 ? 'scaleX(1)' : 'scaleX(0)',
      pl: on(at === 2),
      vib: at === 2 ? 'vib' : 'still',
    }),
  }),
  moonshot: () => ({
    label: t('A capsule fired from a cannon, and a Moon with a face'),
    start: 1,
    control: { kind: 'tap', labels: [t('Fire the cannon'), t('Shoot it again')] },
    values: (at) => ({
      say: [t('Six astronomers climbed into a capsule shaped like a shell. The Moon suspects nothing.'), t('Bull’s-eye! That is how one of cinema’s most famous pictures was born.')][at]!,
      m0: on(at === 0),
      m1: at,
      co: 1,
      shake: at ? 'ouch' : 'bob',
      cap: at ? 'translate(196px,108px) rotate(16deg)' : 'translate(86px,210px) rotate(-38deg)',
    }),
  }),
  emoji: () => ({
    label: t('Two Japanese words join and turn into a face, pixel by pixel'),
    start: 2,
    control: { kind: 'tap', labels: [t('Join them'), t('Turn it into pixels'), t('One more'), t('Start again')] },
    values: (at) => ({
      t0: t('picture'),
      t1: t('character'),
      t2: t('12 × 12 pixels'),
      say: [t('絵 means “picture” and 文字 means “character”.'), t('Side by side: e + moji = emoji.'), t('The first emoji fitted into 12 by 12 squares.'), t('The weather was an emoji too. This umbrella is our own drawing.')][at]!,
      ta: at ? 'translateX(-79px)' : 'translateX(-104px)',
      tb: at ? 'translateX(47px)' : 'translateX(76px)',
      p1: at === 2,
      p2: at === 3,
      w0: on(at < 2),
      w1: on(at >= 2),
    }),
  }),
  carroll: () => ({
    label: t('A mathematics teacher who writes formulas by day and draws Alice by night'),
    start: 21,
    control: { kind: 'slide', label: t('Clock'), min: 9, max: 23, display: (at) => `${String(at).padStart(2, '0')}:00` },
    values: (at) => {
      const night = Math.min(1, Math.max(0, (at - 15) / 4));
      return {
        eq: 1 - night,
        ali: night,
        day: on(at < 18),
        ngt: on(at >= 19),
        wall: at < 16 ? '#f0c98a' : at < 19 ? '#d98a5c' : '#4a3a78',
        sky: at < 16 ? '#8fd3ff' : at < 19 ? '#ff9a5c' : '#1b2350',
        say: at < 16 ? t('By day: Charles Dodgson, teacher of mathematics at Oxford.') : at < 19 ? t('Evening falls. Ears are growing out of the formulas.') : t('By night: Lewis Carroll. The same man under another name.'),
      };
    },
  }),
  anthem: () => ({
    label: t('Footballers during the anthem: Türkiye sings, Spain stays silent'),
    start: 1,
    control: { kind: 'steps', labels: [t('Türkiye'), t('Spain')] },
    values: (at) => ({
      say: [t('The İstiklal Marşı plays and the whole team sings along.'), t('The Marcha Real plays. Nobody forgot anything: there are no words to sing.')][at]!,
      a0: on(at === 0),
      a1: on(at === 1),
    }),
  }),
  trench: () => ({
    label: t('Mount Everest being lowered into the Mariana Trench'),
    start: TRENCH,
    control: { kind: 'slide', label: t('Lower the mountain'), min: 0, max: TRENCH, step: 45, display: (at) => `${number(at)} m` },
    values: (at) => {
      const peak = EVEREST - at;
      const about = number(Math.round(Math.abs(peak) / 10) * 10);
      return {
        m: `translate(180px,${px(132 + at * 0.0136)})`,
        bu: on(at > 1500),
        la: on(at > 10700),
        say:
          at < 200
            ? t('Everest by the sea: {0} metres.', number(EVEREST))
            : peak > 150
              ? t('Still above the water: {0} metres.', about)
              : peak > -150
                ? t('The summit is right at the surface. And the bottom is still far!')
                : at < 10700
                  ? t('{0} metres of water above the summit.', about)
                  : t('It has touched the bottom. The summit is still 2 kilometres under water.'),
      };
    },
  }),
  leave: () => ({
    label: t('Five prisoners on a snowy road, on a week’s leave'),
    start: 2,
    control: { kind: 'slide', label: t('Days of leave'), min: 0, max: 7, display: (at) => (at === 0 ? t('The gate is shut') : t('Day {0}', at)) },
    values: (at) => {
      const inside = at === 0 || at === 7;
      const far = Math.sin((Math.PI * at) / 7);
      const reach = (n: number) => (inside ? 0 : 0.12 + n * 0.13 + far * 0.3);
      return {
        day: at === 0 ? '–' : `${at}/7`,
        dr: inside ? '#3a3f4a' : '#ffd98a',
        gate: inside ? 'translateX(0px)' : 'translateX(-58px)',
        say:
          at === 0
            ? t('Five prisoners are waiting for a week of leave.')
            : at < 3
              ? t('The gate is open. All five set off for home.')
              : at < 5
                ? t('Each is in a different town, but it is no freer outside.')
                : at < 7
                  ? t('The day to go back is coming closer.')
                  : t('The leave is over. Yılmaz Güney wrote this story in a cell.'),
        ...each(5, 'p', (n) => `translate(${px(70 + reach(n) * 250)},${px(258 - reach(n) * 62)}) scale(${(1.12 - reach(n) * 0.55).toFixed(2)})`),
        ...each(5, 'po', () => on(!inside)),
      };
    },
  }),
  mehter: () => ({
    label: t('An Ottoman military band playing on top of piano keys'),
    start: 2,
    control: { kind: 'steps', labels: [t('Left hand'), t('Right hand'), t('Both hands')] },
    values: (at) => {
      const left = at !== 1;
      const right = at !== 0;
      const play = (playing: boolean, motion: string) => (playing ? motion : 'still');
      return {
        say: [t('The left hand strikes like drum and cymbals: boom, clash, boom, clash.'), t('The right hand carries the shrill tune, in place of the zurna.'), t('Both together: a whole band out of a single piano.')][at]!,
        lo: left ? 1 : 0.35,
        ro: right ? 1 : 0.35,
        lc: play(left, 'bob'),
        rc: play(right, 'bob'),
        stick: play(left, 'beat'),
        cl: play(left, 'clapl'),
        cr: play(left, 'clapr'),
        kl: play(left, 'key'),
        kr: play(right, 'key'),
        la: on(left),
        ra: on(right),
        rn: on(right),
      };
    },
  }),
  castle: () => ({
    label: t('A cell in an island castle, a tunnel, and an escape by sea'),
    start: 1,
    control: { kind: 'steps', labels: [t('Cell'), t('Tunnel'), t('Sack'), t('Sea')] },
    values: (at) => ({
      say: [t('Edmond Dantès, innocent, in the Château d’If. 14 marks on the wall, 14 years.'), t('Abbé Faria, digging a tunnel from the next cell, comes up in his.'), t('When Faria dies, Dantès takes his place in the burial sack. The guards throw him into the sea.'), t('Free! Next come a treasure and a very patient revenge.')][at]!,
      tu: at >= 1 ? '#1a1424' : '#8a7f94',
      isl: at === 3 ? 1 : 0.25,
      ...each(4, 's', (n) => on(at === n)),
    }),
  }),
  troy: () => {
    const layers = ['IX', 'VIII', 'VII', 'VI', 'V', 'IV', 'III', 'II', 'I'];
    return {
      label: t('Nine layers of Troy on top of each other in the mound of Hisarlık'),
      start: 8,
      control: { kind: 'slide', label: t('Start digging'), min: 1, max: 9, display: (at) => t('Troy {0}', layers[at - 1]!) },
      values: (at) => ({
        ph: 0,
        dg: `translate(222px,${px(104 + at * 20.6)}) scale(.62)`,
        say: [
          t('Troy IX: Roman times. Even then, tourists came.'),
          t('Troy VIII: a Greek town. Alexander the Great visited it.'),
          t('Troy VII: a city destroyed. One of the layers that fit the war story best.'),
          t('Troy VI: a rich harbour city with high walls.'),
          t('Troy V: new houses on top of the ones below.'),
          t('Troy IV: around 2000 BC. Domed ovens appear.'),
          t('Troy III: small houses over the ruins.'),
          t('Troy II: gold jewellery! Schliemann thought it was King Priam’s.'),
          t('Troy I: the city at the very bottom, around 3000 BC.'),
        ][at - 1]!,
        ...each(9, 'k', (n) => on(n < at)),
        ...each(9, 'h', (n) => on(n >= at)),
      }),
    };
  },
  bones: () => ({
    label: t('Skull and tailbone pieces that join as a child grows'),
    start: 0,
    control: { kind: 'slide', label: t('Age'), min: 0, max: 25, display: (at) => (at === 0 ? t('Newborn') : at === 1 ? t('1 year old') : t('{0} years old', at)) },
    values: (at) => {
      const gap = Math.max(0, 1 - at / 2) * 7 + (at < 25 ? 1.2 : 0);
      const spine = at < 16 ? 7 : Math.max(0, (7 * (25 - at)) / 9);
      return {
        w0: t('Skull, from above'),
        w1: t('Sacrum'),
        cnt: at === 0 ? '≈ 300' : at === 25 ? '206' : t('fewer'),
        sk: `scale(${(0.78 + 0.22 * Math.min(1, at / 12)).toFixed(3)})`,
        fl: `translate(${px(-gap)},${px(-gap * 1.2)})`,
        fr2: `translate(${px(gap)},${px(-gap * 1.2)})`,
        pl: `translate(${px(-gap)},0px)`,
        pr: `translate(${px(gap)},0px)`,
        oc: `translate(0px,${px(gap * 1.1)})`,
        ft: on(at < 2),
        say:
          at === 0
            ? t('The skull is in pieces. The soft spot in the middle is the fontanelle.')
            : at < 2
              ? t('The plates are moving closer. The soft spot is shrinking.')
              : at < 3
                ? t('The soft spot has closed.')
                : at < 16
                  ? t('The ends of the long bones are joining their shafts too.')
                  : at < 25
                    ? t('Now it is the sacrum’s turn: five bones become one.')
                    : t('All joined: 206 bones.'),
        ...each(5, 'v', (n) => `translate(0px,${px(n * (19 + spine))})`),
      };
    },
  }),
};

export function StageScene({ name }: { name: StageName }) {
  const [scene] = useState(SCENES[name]);
  const { control } = scene;
  const [at, setAt] = useState(scene.start);
  const { say, ...values } = scene.values(at);
  return (
    <View style={styles.root}>
      <View style={styles.bleed}>
        <Stage name={name} label={scene.label} values={values as StageValues} />
      </View>
      {control.kind === 'slide' ? (
        <Slider light label={control.label} display={control.display(at)} value={at} min={control.min} max={control.max} step={control.step ?? 1} onChange={setAt} />
      ) : control.kind === 'tap' ? (
        <Button
          tone="coral"
          label={control.labels[at]!}
          onPress={() => {
            haptics.tap();
            setAt((at + 1) % control.labels.length);
          }}
        />
      ) : (
        <Steps labels={control.labels} value={at} onChange={setAt} />
      )}
      <Say>{say}</Say>
    </View>
  );
}

function Say({ children }: { children: ReactNode }) {
  return (
    <Text style={styles.say} accessibilityLiveRegion="polite">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  // The drawing fills the panel's top edge to edge; 20 is the panel's own padding.
  bleed: { marginTop: -20, marginHorizontal: -20, borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  say: { minHeight: 50, fontFamily: fonts.bodyHeavy, fontSize: 19, lineHeight: 25, letterSpacing: -0.4, color: colors.ink },
});
