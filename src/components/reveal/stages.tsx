import { useEffect, useState, type ReactNode } from 'react';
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
    | { kind: 'tap'; labels: readonly string[]; /** A step that moves on by itself. */ passing?: { at: number; ms: number } }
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
      cf: at === 4,
    }),
  }),
  didgeridoo: () => ({
    label: t('Termites hollowing out a log that has been cut open'),
    start: 46,
    control: { kind: 'slide', label: t('Let the termites work'), min: 0, max: 100, display: (at) => (at === 100 ? t('Ready') : t('{0}% hollow', at)) },
    values: (at) => ({
      hx: `translateX(${px(22 + 3.14 * at)})`,
      hy: `translateX(${px(-22 - 3.14 * at)})`,
      tx: `translateX(${px(22 + 3.14 * at)})`,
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
      gy: ['translate(0px,0px)', 'translate(-54px,-34px)', 'translate(52px,-44px)', 'translate(0px,0px)'][at]!,
      hop: ['translate(0px,0px)', 'translate(-26px,-4px)', 'translate(26px,-12px)', 'translate(0px,0px)'][at]!,
      ga: on(at < 3),
      pa: on(at === 3),
      ps: at === 3 ? 'scale(1)' : 'scale(0.6)',
    }),
  }),
  rain: () => ({
    label: t('A rain gauge in the Atacama Desert'),
    start: 18,
    control: { kind: 'slide', label: t('Let the years pass'), min: 1, max: 50, display: (at) => (at === 1 ? t('1 year') : t('{0} years', at)) },
    values: (at) => {
      const rain = at * 0.76;
      const angle = (Math.PI * ((at * 7) % 50)) / 50;
      return {
        wy: `translateY(${px(-Math.max(1.4, rain * 4.6))})`,
        sun: `translate(${px(180 - 150 * Math.cos(angle))},${px(104 - 70 * Math.sin(angle))})`,
        eve: on(at % 6 === 5),
        heat: 1,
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
      m: ['translate(104px,346px) scale(.95)', 'translate(226px,268px) scale(.7)', 'translate(286px,196px) scale(.5)', 'translate(214px,122px) scale(.36)'][at]!,
      fi: on(at === 1),
      ...each(4, 'r', (n) => (3 - n <= at ? 'translateY(0px)' : 'translateY(300px)')),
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
      const liquid = at >= -38;
      return {
        ty: `translateY(${px(284 - ((at + 60) / 90) * 238)})`,
        li: on(liquid),
        so: on(!liquid),
        fr: on(at < 0),
        snow: on(at < 0),
        cold: on(at < 0),
        hot: on(at >= 18),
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
      sun: `translate(${40 + at * 66}px,${[96, 56, 38, 58, 104][at]}px)`,
      dusk: on(at >= 3),
      fa: on(at === 4),
      fx: at === 4 ? 'translateX(0px)' : 'translateX(110px)',
      ...each(5, 'n', (n) => on(at >= n)),
    }),
  }),
  violin: () => ({
    label: t('A violin seen from the front, from the back, and played'),
    start: 0,
    control: { kind: 'steps', labels: [t('Front'), t('Back side'), t('Play it')] },
    values: (at) => ({
      w0: t('Spruce'),
      w1: t('Maple'),
      say: [t('The front is spruce: light and springy, it makes the sound bigger. Most of it came from high mountain forests.'), t('The back is maple. The flames are not paint, they are the wood’s own pattern.'), t('About 500 of his violins survive. Some are still played in concerts.')][at]!,
      fo: on(at !== 1),
      bo: on(at === 1),
      l0: on(at === 0),
      l1: on(at === 1),
      fs: at === 1 ? 'scaleX(0.02)' : 'scaleX(1)',
      bs: at === 1 ? 'scaleX(1)' : 'scaleX(0.02)',
      pl: on(at === 2),
      sa: at === 2 ? 'st1' : 'still',
      sb: at === 2 ? 'st2' : 'still',
      bw: at === 2 ? 'bow2' : 'still',
      sw: at === 2 ? 'sway2' : 'still',
    }),
  }),
  moonshot: () => ({
    label: t('A capsule fired from a cannon, and a Moon with a face'),
    start: 0,
    // The capsule flies for a moment, then the Moon is hit without another tap.
    control: { kind: 'tap', labels: [t('Fire the cannon'), '…', t('Shoot it again')], passing: { at: 1, ms: 1050 } },
    values: (at) => {
      const hit = at === 2;
      const flying = at === 1;
      return {
        say: [t('Six astronomers climbed into a capsule shaped like a shell. The Moon suspects nothing.'), t('Fire! The capsule shoots up into the sky.'), t('Bull’s-eye! That is how one of cinema’s most famous pictures was born.')][at]!,
        calm: on(!hit),
        ouch: on(hit),
        mt: hit ? 'translate(182px,196px) scale(1.42)' : flying ? 'translate(212px,142px) scale(1.03)' : 'translate(214px,138px) scale(1)',
        mcls: hit ? 'ouch' : 'bob',
        cap: at === 0 ? 'translate(128px,272px) rotate(-32deg) scale(.45)' : 'translate(150px,130px) rotate(-6deg) scale(.95)',
        co: on(flying),
        tr: on(flying),
        boom: flying,
        rec: flying ? 'translate(-9px,8px)' : 'translate(0px,0px)',
        fg: hit ? 'translate(0px,175px)' : 'translate(0px,0px)',
      };
    },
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
      ta: at ? 'translateX(-56px)' : 'translateX(-98px)',
      tb: at ? 'translateX(40px)' : 'translateX(82px)',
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
        eve: on(at >= 16),
        dim: at < 16 ? 0 : at < 19 ? 0.45 : 1,
        rb: at >= 18 ? 'translate(306px,322px)' : 'translate(306px,520px)',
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
    start: 0,
    control: { kind: 'slide', label: t('Lower the mountain'), min: 0, max: TRENCH, step: 45, display: (at) => `${number(at)} m` },
    values: (at) => {
      const peak = EVEREST - at;
      const down = at / TRENCH;
      const about = number(Math.round(Math.abs(peak) / 10) * 10);
      return {
        cam: `translate(0px,${px(300 - down * down * (3 - 2 * down) * 282)})`,
        m: `translate(179px,${px(at * 0.031)})`,
        ...each(6, 'd', (n) => number(n * 2000)),
        bu: on(at > 700),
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
      // How far along the road each one is, 0 at the gate and 1 at the village.
      const place = (n: number) => {
        const along = inside ? 0 : 0.1 + n * 0.12 + far * 0.34;
        const road = [[64, 306], [110, 324], [182, 296], [246, 272], [284, 238], [302, 211], [326, 180]] as const;
        const part = along * (road.length - 1);
        const from = Math.min(road.length - 2, Math.floor(part));
        const x = road[from]![0] + (road[from + 1]![0] - road[from]![0]) * (part - from);
        const y = road[from]![1] + (road[from + 1]![1] - road[from]![1]) * (part - from);
        return `translate(${px(x)},${px(y)}) scale(${(1.12 - along * 0.82).toFixed(2)})`;
      };
      return {
        day: at === 0 ? '–' : `${at}/7`,
        lit: on(!inside),
        gate: on(inside),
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
        ...each(5, 'p', place),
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
      ce: on(at < 2),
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
        dg: `translate(214px,${px(73.4 + at * 31.9)})`,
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
        sk: `scale(${(0.72 + 0.24 * Math.min(1, at / 12)).toFixed(3)})`,
        fl: `translate(${px(-gap)},${px(-gap * 1.2)})`,
        fr2: `translate(${px(gap)},${px(-gap * 1.2)})`,
        pl: `translate(${px(-gap)},0px)`,
        pr: `translate(${px(gap)},0px)`,
        oc: `translate(0px,${px(gap * 1.1)})`,
        ft: on(at < 2),
        cl: on(at >= 2),
        mem: on(at < 3),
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
        ...each(5, 'v', (n) => `translate(0px,${px(n * (26 + spine * 1.2))})`),
      };
    },
  }),
  flamingo: () => ({
    label: t('A flamingo feeding in a salt lake, its feathers grey or pink'),
    start: 4,
    control: { kind: 'slide', label: t('Feed it shrimp'), min: 0, max: 10, display: (at) => (at === 0 ? t('Grey') : at < 5 ? t('Pale pink') : at < 9 ? t('Pink') : t('Bright pink')) },
    values: (at) => ({
      pk: at / 10,
      sh: on(at > 0),
      sp: on(at >= 9),
      say: at === 0 ? t('Flamingos aren’t born pink. Young ones have grey feathers.') : at < 5 ? t('Shrimp and algae carry carotenoids. The colour moves into the feathers.') : at < 9 ? t('The more it eats, the pinker it gets. Carrots get their orange from the same family.') : t('Full colour! Without this food the new feathers would come out pale.'),
    }),
  }),
  dracula: () => ({
    label: t('Dracula on the terrace of his castle, by night and by day'),
    start: 24,
    control: { kind: 'slide', label: t('Move the clock'), min: 18, max: 36, display: (at) => `${String(at % 24).padStart(2, '0')}:00` },
    values: (at) => {
      const light = at === 18 ? 0.42 : at === 19 ? 0.18 : at < 29 ? 0 : at === 29 ? 0.12 : at === 30 ? 0.45 : at === 31 ? 0.8 : 1;
      const night = (at - 24) / 6;
      return {
        day: light,
        red: on(at < 30),
        warm: at === 18 || at === 30 ? 0.9 : at === 19 || at === 31 ? 0.55 : 0,
        bat: on(at > 19 && at < 29),
        st: on(at > 19 && at < 29),
        moon: `translate(${px(262 + night * 60)},${px(70 + night * night * 100)})`,
        mo: on(at > 18 && at < 30),
        sun: `translate(${px(326 - (at - 30) * 9)},${px(124 - (at - 30) * 13)})`,
        su: on(at >= 30),
        say: at < 20 ? t('The sun goes down. The Count’s powers wake up.') : at < 29 ? t('Night. In the novel he can turn into a bat, a wolf or mist.') : at < 32 ? t('Sunrise! In a film he would be ash by now. In the novel nothing happens to him.') : t('Broad daylight, still standing. Stoker’s Dracula walks by day too, only his powers rest.'),
      };
    },
  }),
  monalisa: () => ({
    label: t('The wall of the Louvre where the Mona Lisa hung in 1911'),
    start: 0,
    control: { kind: 'steps', labels: [t('Sunday'), t('Monday'), t('Later'), t('Trunk')] },
    values: (at) => ({
      say: [
        t('20 August 1911. Hardly anyone stops in front of her. She isn’t world-famous yet.'),
        t('The museum is closed. Peruggia, in a white smock like the staff, lifts her off the hooks and leaves.'),
        t('Now everybody comes, to stare at the empty wall.'),
        t('For two years she lies in a trunk in his Paris room. He is caught when he tries to sell her in Florence.'),
      ][at]!,
      pa: at === 0 ? 'translate(179px,135px)' : at === 1 ? 'translate(243px,236px) rotate(5deg)' : 'translate(470px,240px) rotate(5deg)',
      th: at === 0 ? 'translateX(-240px)' : at === 1 ? 'translateX(0px)' : 'translateX(300px)',
      cr: at === 2 ? 'translateY(0px)' : 'translateY(210px)',
      tr: on(at === 3),
    }),
  }),
  theremin: () => {
    const notes = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];
    return {
      label: t('Two hands in the air around a theremin on a concert stage'),
      start: 2,
      control: { kind: 'slide', label: t('Bring your hand closer'), min: 0, max: 7, display: (at) => notes[at]! },
      values: (at) => ({
        hand: `translate(${px(at * 12.5)},0px)`,
        nt: notes[at]!,
        ...each(8, 'w', (n) => on(at === n)),
        near: 0.25 + at * 0.1,
        say: at < 3 ? t('The hand is far from the rod: a deep note. Nobody touches anything.') : at < 6 ? t('Closer to the rod, the note climbs. Your body is part of the electric circuit.') : t('Almost touching: the highest note. One twitch and it is out of tune.'),
      }),
    };
  },
  uyuni: () => ({
    label: t('The salt flat of Uyuni, dry, under water and at night'),
    start: 1,
    control: { kind: 'steps', labels: [t('Dry'), t('After rain'), t('At night')] },
    values: (at) => ({
      dry: on(at === 0),
      wet: on(at === 1),
      nig: on(at === 2),
      mir: on(at > 0),
      dim: at === 2 ? 0.62 : at === 1 ? 0.18 : 0,
      say: [t('A crust of salt at 3,656 metres. Over the whole flat the height varies by less than a metre.'), t('A thin sheet of water turns it into a mirror 129 km across.'), t('No wind, no ripples: the Milky Way is above you and under your feet.')][at]!,
    }),
  }),
  jellyfish: () => {
    const names = [t('Adult'), t('Hurt'), t('Hurt'), t('Ball of cells'), t('Ball of cells'), t('Polyp'), t('Polyp'), t('Polyp'), t('Young again')];
    const body = [[190, 150, 0, 1], [192, 156, 7, 0.96], [198, 198, 18, 0.8], [192, 248, 0, 0.7], [188, 302, 0, 0.5], [188, 304, 0, 0.42], [188, 306, 0, 0.3], [188, 306, 0, 0.3], [188, 306, 0, 0.3]];
    const grown = [0.05, 0.05, 0.05, 0.05, 0.05, 0.36, 0.7, 1, 1];
    return {
      label: t('A tiny jellyfish that shrinks into a ball and grows back into a polyp on the seabed'),
      start: 0,
      control: { kind: 'slide', label: t('Rewind its life'), min: 0, max: 8, display: (at) => names[at]! },
      values: (at) => {
        const [x, y, turn, size] = body[at]!;
        return {
          pos: `translate(${px(x!)},${px(y!)}) rotate(${turn}deg) scale(${size})`,
          ad: on(at === 0),
          hu: on(at === 1 || at === 2),
          ba: on(at > 2 && at < 6),
          pol: `translate(188px,321px) scale(${grown[at]})`,
          po: on(at > 4),
          yo: on(at === 8),
          fi: at === 0 ? 'translate(450px,186px)' : at === 1 ? 'translate(286px,160px)' : 'translate(-90px,96px)',
          fo: on(at === 1),
          nm: names[at]!,
          mm: t('4.5 mm'),
          say: at === 0 ? t('A full-grown adult, only about 4.5 mm across. From here other animals can only grow older.') : at < 3 ? t('It is hurt, or starving. Its bell and tentacles shrink and it sinks to the bottom.') : at < 5 ? t('It does not die. It turns into a small ball of cells and settles on the seabed.') : at < 8 ? t('The ball sends out thin shoots and becomes a polyp again: the youngest stage of its life.') : t('Tiny new jellyfish bud off the polyp. Its life starts all over again.'),
        };
      },
    };
  },
  lighthouse: () => ({
    label: t('The Lighthouse of Alexandria by day and by night, after the earthquakes and the fort that stands there today'),
    start: 1,
    control: { kind: 'steps', labels: [t('Day'), t('Night'), t('Quake'), t('Today')] },
    values: (at) => ({
      d: on(at === 0),
      n: on(at === 1),
      r: on(at === 2),
      f: on(at === 3),
      gh: on(at > 1),
      t1: t('Square'),
      t2: t('Octagonal'),
      t3: t('Round'),
      hm: t('at least 100 m'),
      yr: at < 2 ? t('3rd century BC') : at === 2 ? t('956 to 1303') : t('Today'),
      say: [
        t('Three tiers of pale stone, at least 100 metres in all. By day a mirror at the top is said to have flashed sunlight.'),
        t('At night a fire burned at the top. Ships steered by its light to find the harbour.'),
        t('Between 956 and 1303 three earthquakes wrecked it. Only a ruin was left.'),
        t('In the 15th century a fort was built on the same spot, with the fallen stones of the lighthouse. It still stands.'),
      ][at]!,
    }),
  }),
  emu: () => ({
    label: t('Emus in a wheat field in Australia in 1932 and soldiers with a machine gun'),
    start: 0,
    control: { kind: 'steps', labels: [t('The flock'), t('Fire!'), t('Truck'), t('Result')] },
    values: (at) => ({
      ...each(4, 's', (n) => on(at === n)),
      fl: on(at === 0 || at === 3),
      tag: [t('About 20,000 emus'), t('Emus: up to 50 km/h'), t('Shots from the truck: 0'), t('Emus 1, army 0')][at]!,
      say: [
        t('November 1932. About 20,000 emus are eating the wheat. The army sends two machine guns and 10,000 rounds.'),
        t('The birds split into small groups and run at up to 50 km/h. In one ambush the gun jams.'),
        t('They mount a gun on a truck. It cannot catch the birds, and the ride is too rough to fire a single shot.'),
        t('In December the army goes home, 9,860 rounds later. The emus stay. The major compares them to tanks.'),
      ][at]!,
    }),
  }),
};

/** The picture, then `intro` (the answer), what the scene says now and its control. */
export function StageScene({ name, intro }: { name: StageName; intro?: ReactNode }) {
  const [scene] = useState(SCENES[name]);
  const { control } = scene;
  const [at, setAt] = useState(scene.start);
  const passing = control.kind === 'tap' ? control.passing : undefined;
  useEffect(() => {
    if (!passing || at !== passing.at) return;
    const timer = setTimeout(() => setAt(at + 1), passing.ms);
    return () => clearTimeout(timer);
  }, [at, passing]);
  const { say, ...values } = scene.values(at);
  return (
    <View style={styles.root}>
      <View style={styles.bleed}>
        <Stage name={name} label={scene.label} values={values as StageValues} />
      </View>
      {/* Right under the picture, so both are on screen together. */}
      {control.kind === 'slide' ? (
        <Slider light label={control.label} display={control.display(at)} value={at} min={control.min} max={control.max} step={control.step ?? 1} onChange={setAt} />
      ) : control.kind === 'tap' ? (
        <Button
          tone="coral"
          label={control.labels[at]!}
          onPress={() => {
            if (passing?.at === at) return;
            haptics.tap();
            setAt((at + 1) % control.labels.length);
          }}
        />
      ) : (
        <Steps labels={control.labels} value={at} onChange={setAt} />
      )}
      {intro}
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
  // Room for three lines, so the page below doesn't jump while the words change.
  say: { minHeight: 69, fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23, color: colors.ink },
});
