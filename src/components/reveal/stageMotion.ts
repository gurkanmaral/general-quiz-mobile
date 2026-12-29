import { cubicBezier } from 'react-native-reanimated';

type Easing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | ReturnType<typeof cubicBezier>;
export type Motion = {
  seconds: number;
  easing: Easing;
  /** The point it turns and grows around, as a share of the drawing's box. The middle when absent. */
  origin?: readonly [x: number, y: number];
  /** Plays back and forth. */
  alternate?: boolean;
  /** Plays once; everything else repeats for as long as the scene is open. */
  once?: boolean;
  delay?: number;
  frames: Readonly<Record<string, { transform?: string; opacity?: number }>>;
};

/** How the moving parts of the drawings in stageArt.json move, by name. */
export const MOTIONS: Readonly<Record<string, Motion>> = {
  beat: { seconds: 0.6, easing: 'ease-in', origin: [1, 0], frames: { '0%': { transform: 'rotate(-26deg)' }, '55%': { transform: 'rotate(-26deg)' }, '75%': { transform: 'rotate(6deg)' }, '100%': { transform: 'rotate(-26deg)' } } },
  blast1: { seconds: 1.3, easing: 'ease-out', once: true, frames: { '0%': { transform: 'translate(0,0) scale(.2)', opacity: 1 }, '100%': { transform: 'translate(46px,-52px) scale(2.1)', opacity: 0 } } },
  blast2: { seconds: 1.3, easing: 'ease-out', once: true, frames: { '0%': { transform: 'translate(0,0) scale(.2)', opacity: 1 }, '100%': { transform: 'translate(18px,-66px) scale(2.3)', opacity: 0 } } },
  blast3: { seconds: 1.3, easing: 'ease-out', once: true, frames: { '0%': { transform: 'translate(0,0) scale(.2)', opacity: 1 }, '100%': { transform: 'translate(70px,-22px) scale(1.8)', opacity: 0 } } },
  blast4: { seconds: 1.3, easing: 'ease-out', once: true, frames: { '0%': { transform: 'translate(0,0) scale(.2)', opacity: 1 }, '100%': { transform: 'translate(-22px,-40px) scale(2.2)', opacity: 0 } } },
  blast5: { seconds: 1.3, easing: 'ease-out', once: true, frames: { '0%': { transform: 'translate(0,0) scale(.2)', opacity: 1 }, '100%': { transform: 'translate(60px,14px) scale(1.9)', opacity: 0 } } },
  blast6: { seconds: 1.3, easing: 'ease-out', once: true, frames: { '0%': { transform: 'translate(0,0) scale(.2)', opacity: 1 }, '100%': { transform: 'translate(-8px,-12px) scale(2.4)', opacity: 0 } } },
  bob: { seconds: 1.6, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translateY(2px)' }, '100%': { transform: 'translateY(-4px)' } } },
  bob3: { seconds: 2.8, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translateY(-4px) rotate(-2deg)' }, '100%': { transform: 'translateY(5px) rotate(2deg)' } } },
  bow2: { seconds: 1.25, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translate(-62px,16px)' }, '100%': { transform: 'translate(58px,-15px)' } } },
  breath: { seconds: 1.8, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'scaleY(1)' }, '100%': { transform: 'scaleY(1.018)' } } },
  clapl: { seconds: 0.6, easing: 'ease-in', frames: { '0%': { transform: 'translateX(-9px)' }, '55%': { transform: 'translateX(-9px)' }, '75%': { transform: 'translateX(3px)' }, '100%': { transform: 'translateX(-9px)' } } },
  clapr: { seconds: 0.6, easing: 'ease-in', frames: { '0%': { transform: 'translateX(9px)' }, '55%': { transform: 'translateX(9px)' }, '75%': { transform: 'translateX(-3px)' }, '100%': { transform: 'translateX(9px)' } } },
  conf: { seconds: 3, easing: 'linear', origin: [0.5, 0.5], frames: { '0%': { transform: 'translateY(-60px) rotate(0deg)', opacity: 0 }, '15%': { opacity: 1 }, '85%': { opacity: 1 }, '100%': { transform: 'translateY(230px) rotate(300deg)', opacity: 0 } } },
  crawl: { seconds: 0.45, easing: 'linear', origin: [0.5, 1], frames: { '0%': { transform: 'translate(0,0) rotate(-3deg)' }, '50%': { transform: 'translate(4px,-1px) rotate(3deg)' }, '100%': { transform: 'translate(0,0) rotate(-3deg)' } } },
  cruise: { seconds: 26, easing: 'linear', frames: { '0%': { transform: 'translate(430px,66px)' }, '100%': { transform: 'translate(-80px,52px)' } } },
  dig2: { seconds: 0.9, easing: 'ease-in', origin: [0, 0.4], frames: { '0%': { transform: 'rotate(-34deg)' }, '55%': { transform: 'rotate(12deg)' }, '100%': { transform: 'rotate(-34deg)' } } },
  fallbit: { seconds: 0.9, easing: 'ease-in', origin: [0.5, 0.5], frames: { '0%': { transform: 'translate(0,0)', opacity: 1 }, '100%': { transform: 'translate(-22px,18px)', opacity: 0 } } },
  flake: { seconds: 5, easing: 'linear', origin: [0.5, 0.5], frames: { '0%': { transform: 'translate(0,-14px)', opacity: 0 }, '10%': { opacity: 1 }, '90%': { opacity: 1 }, '100%': { transform: 'translate(14px,120px)', opacity: 0 } } },
  flame: { seconds: 0.7, easing: 'ease-in-out', origin: [0.5, 1], frames: { '0%': { transform: 'scale(1,.94) rotate(-2deg)' }, '50%': { transform: 'scale(.92,1.1) rotate(2deg)' }, '100%': { transform: 'scale(1.03,.98) rotate(-1deg)' } } },
  flash: { seconds: 0.5, easing: 'ease-out', once: true, frames: { '0%': { transform: 'scale(.2)', opacity: 1 }, '35%': { transform: 'scale(1.25)', opacity: 1 }, '100%': { transform: 'scale(1.5)', opacity: 0 } } },
  float2: { seconds: 2.2, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translateY(4px) rotate(-5deg)' }, '100%': { transform: 'translateY(-5px) rotate(6deg)' } } },
  gallop: { seconds: 0.55, easing: 'ease-in-out', frames: { '0%': { transform: 'translateY(0) rotate(-3deg)' }, '50%': { transform: 'translateY(-6px) rotate(4deg)' }, '100%': { transform: 'translateY(0) rotate(-3deg)' } } },
  glow2: { seconds: 3, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'scale(.97)', opacity: 0.8 }, '100%': { transform: 'scale(1.05)', opacity: 1 } } },
  glow3: { seconds: 0.9, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { opacity: 0.65 }, '100%': { opacity: 1 } } },
  hop3: { seconds: 2.4, easing: 'ease-in-out', origin: [0.5, 1], frames: { '0%': { transform: 'translateY(0) rotate(0deg)' }, '70%': { transform: 'translateY(0) rotate(0deg)' }, '80%': { transform: 'translateY(-5px) rotate(-8deg)' }, '100%': { transform: 'translateY(0) rotate(0deg)' } } },
  hop4: { seconds: 0.9, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'translateY(3px) rotate(-2deg)' }, '100%': { transform: 'translateY(-3px) rotate(2deg)' } } },
  hop5: { seconds: 1.1, easing: 'ease-in-out', origin: [0.5, 0.5], frames: { '0%': { transform: 'translateY(4px)', opacity: 0 }, '40%': { transform: 'translateY(-10px)', opacity: 1 }, '100%': { transform: 'translateY(6px)', opacity: 0 } } },
  kb: { seconds: 9, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'scale(1.004)' }, '100%': { transform: 'scale(1.05)' } } },
  key: { seconds: 0.9, easing: 'ease-in', frames: { '0%': { transform: 'translateY(0)' }, '60%': { transform: 'translateY(0)' }, '78%': { transform: 'translateY(6px)' }, '100%': { transform: 'translateY(0)' } } },
  mote: { seconds: 7, easing: 'linear', origin: [0.5, 0.5], frames: { '0%': { transform: 'translate(0,0)', opacity: 0 }, '30%': { opacity: 1 }, '70%': { opacity: 1 }, '100%': { transform: 'translate(16px,-38px)', opacity: 0 } } },
  note2: { seconds: 3.2, easing: 'ease-out', origin: [0.5, 0.5], frames: { '0%': { transform: 'translate(0,14px) rotate(-12deg) scale(.6)', opacity: 0 }, '25%': { opacity: 1 }, '100%': { transform: 'translate(12px,-62px) rotate(14deg) scale(1.1)', opacity: 0 } } },
  ouch: { seconds: 3, easing: 'ease-out', delay: 1, frames: { '0%': { transform: 'translate(0,0)' }, '8%': { transform: 'translate(9px,-5px) rotate(5deg)' }, '16%': { transform: 'translate(-6px,3px) rotate(-3deg)' }, '26%': { transform: 'translate(3px,-1px)' }, '36%': { transform: 'translate(0,0)' }, '100%': { transform: 'translate(0,0)' } } },
  petal: { seconds: 7, easing: 'linear', origin: [0.5, 0.5], frames: { '0%': { transform: 'translate(20px,-30px) rotate(0deg)', opacity: 0 }, '12%': { opacity: 1 }, '85%': { opacity: 1 }, '100%': { transform: 'translate(-70px,150px) rotate(260deg)', opacity: 0 } } },
  plume: { seconds: 2.2, easing: 'ease-in-out', origin: [0, 0.5], alternate: true, frames: { '0%': { transform: 'scaleX(.8)', opacity: 0.6 }, '100%': { transform: 'scaleX(1.12)', opacity: 1 } } },
  popin: { seconds: 0.34, easing: 'ease-out', origin: [0.5, 0.5], once: true, frames: { '0%': { transform: 'scale(0)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } } },
  puff: { seconds: 1.8, easing: 'ease-out', frames: { '0%': { transform: 'scale(1)', opacity: 0.9 }, '100%': { transform: 'translate(-16px,-24px) scale(1.7)', opacity: 0 } } },
  pump: { seconds: 1.1, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'scale(1.08,.9)' }, '100%': { transform: 'scale(.92,1.1)' } } },
  rain2: { seconds: 0.9, easing: 'linear', frames: { '0%': { transform: 'translate(20px,-120px)' }, '100%': { transform: 'translate(-50px,300px)' } } },
  ringo: { seconds: 2.4, easing: 'ease-out', origin: [0.5, 0.5], frames: { '0%': { transform: 'scale(.45)', opacity: 0 }, '25%': { opacity: 0.8 }, '100%': { transform: 'scale(1.9)', opacity: 0 } } },
  rise: { seconds: 2.6, easing: 'ease-out', frames: { '0%': { transform: 'translateY(16px)', opacity: 0 }, '30%': { opacity: 1 }, '100%': { transform: 'translateY(-30px)', opacity: 0 } } },
  rise2: { seconds: 3, easing: 'ease-in', origin: [0.5, 0.5], frames: { '0%': { transform: 'translateY(20px) scale(.5)', opacity: 0 }, '25%': { opacity: 1 }, '100%': { transform: 'translate(5px,-54px) scale(1.2)', opacity: 0 } } },
  rock2: { seconds: 2.1, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'translateY(1px) rotate(-2.4deg)' }, '100%': { transform: 'translateY(-2px) rotate(2.4deg)' } } },
  scr: { seconds: 1.3, easing: 'linear', origin: [0.5, 0.5], frames: { '0%': { transform: 'translateX(0)', opacity: 1 }, '18%': { transform: 'translateX(0)', opacity: 1 }, '20%': { transform: 'translateX(37px)', opacity: 0.2 }, '48%': { transform: 'translateX(37px)', opacity: 0.2 }, '50%': { transform: 'translateX(-22px)', opacity: 0.9 }, '72%': { transform: 'translateX(-22px)', opacity: 0.9 }, '74%': { transform: 'translateX(11px)', opacity: 0 }, '100%': { transform: 'translateX(11px)', opacity: 0 } } },
  shaft: { seconds: 4.2, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translateX(-8px)', opacity: 0.35 }, '100%': { transform: 'translateX(14px)', opacity: 1 } } },
  shake: { seconds: 0.28, easing: 'linear', frames: { '0%': { transform: 'translate(0,0) rotate(0deg)' }, '25%': { transform: 'translate(2px,-2px) rotate(2deg)' }, '50%': { transform: 'translate(-2px,1px) rotate(-2deg)' }, '75%': { transform: 'translate(1px,2px) rotate(1deg)' }, '100%': { transform: 'translate(0,0) rotate(0deg)' } } },
  shimw: { seconds: 2.8, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { opacity: 0.6 }, '100%': { opacity: 1 } } },
  sing: { seconds: 0.7, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'translateY(0) rotate(-1.5deg)' }, '100%': { transform: 'translateY(-5px) rotate(1.5deg)' } } },
  sink: { seconds: 9, easing: 'linear', origin: [0.5, 0.5], frames: { '0%': { transform: 'translate(0,-24px)', opacity: 0 }, '15%': { opacity: 1 }, '85%': { opacity: 1 }, '100%': { transform: 'translate(9px,30px)', opacity: 0 } } },
  soar2: { seconds: 8, easing: 'ease-in-out', frames: { '0%': { transform: 'translate(236px,44px) rotate(-6deg)' }, '50%': { transform: 'translate(300px,66px) rotate(8deg)' }, '100%': { transform: 'translate(236px,44px) rotate(-6deg)' } } },
  st1: { seconds: 0.06, easing: 'linear', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translateX(-1px)' }, '100%': { transform: 'translateX(1px)' } } },
  st2: { seconds: 0.08, easing: 'linear', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translateX(1.3px)' }, '100%': { transform: 'translateX(-1.3px)' } } },
  surf: { seconds: 2.8, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translate(-14px,-3px)' }, '100%': { transform: 'translate(12px,9px)' } } },
  sway: { seconds: 2.6, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'rotate(-4deg)' }, '100%': { transform: 'rotate(4deg)' } } },
  sway2: { seconds: 1.25, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'rotate(-1.4deg)' }, '100%': { transform: 'rotate(1.6deg)' } } },
  tumble: { seconds: 2.6, easing: 'ease-in-out', origin: [0.5, 0.5], alternate: true, frames: { '0%': { transform: 'translate(0,-6px) rotate(-14deg)' }, '100%': { transform: 'translate(6px,8px) rotate(18deg)' } } },
  twinkle: { seconds: 1.3, easing: 'ease-in-out', alternate: true, frames: { '0%': { opacity: 1 }, '100%': { opacity: 0.3 } } },
  vib: { seconds: 0.07, easing: 'linear', alternate: true, frames: { '0%': { transform: 'translateX(-1.2px)' }, '100%': { transform: 'translateX(1.2px)' } } },
  walk: { seconds: 0.45, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'translateY(0) rotate(-3deg)' }, '100%': { transform: 'translateY(-3px) rotate(3deg)' } } },
  wave: { seconds: 0.5, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'scaleY(.45)' }, '100%': { transform: 'scaleY(1.1)' } } },
};
