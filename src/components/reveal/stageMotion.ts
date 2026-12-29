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
  arrow: { seconds: 2.4, easing: 'ease-in', frames: { '0%': { transform: 'translate(90px,-19px)', opacity: 0 }, '12%': { opacity: 1 }, '22%': { transform: 'translate(0,0)', opacity: 1 }, '100%': { transform: 'translate(0,0)', opacity: 1 } } },
  beam: { seconds: 3.2, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'rotate(-7deg)' }, '100%': { transform: 'rotate(7deg)' } } },
  beat: { seconds: 0.6, easing: 'ease-in', origin: [1, 0], frames: { '0%': { transform: 'rotate(-26deg)' }, '55%': { transform: 'rotate(-26deg)' }, '75%': { transform: 'rotate(6deg)' }, '100%': { transform: 'rotate(-26deg)' } } },
  blob: { seconds: 1.7, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'scale(1,1)' }, '100%': { transform: 'scale(1.02,1.35)' } } },
  bob: { seconds: 1.6, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translateY(2px)' }, '100%': { transform: 'translateY(-4px)' } } },
  bow: { seconds: 1.1, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translate(-26px,14px)' }, '100%': { transform: 'translate(28px,-15px)' } } },
  breath: { seconds: 1.8, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'scaleY(1)' }, '100%': { transform: 'scaleY(1.018)' } } },
  chomp: { seconds: 1.3, easing: 'ease-in', origin: [0, 1], frames: { '0%': { transform: 'rotate(0deg)' }, '60%': { transform: 'rotate(0deg)' }, '80%': { transform: 'rotate(-13deg)' }, '100%': { transform: 'rotate(0deg)' } } },
  clapl: { seconds: 0.6, easing: 'ease-in', frames: { '0%': { transform: 'translateX(-9px)' }, '55%': { transform: 'translateX(-9px)' }, '75%': { transform: 'translateX(3px)' }, '100%': { transform: 'translateX(-9px)' } } },
  clapr: { seconds: 0.6, easing: 'ease-in', frames: { '0%': { transform: 'translateX(9px)' }, '55%': { transform: 'translateX(9px)' }, '75%': { transform: 'translateX(-3px)' }, '100%': { transform: 'translateX(9px)' } } },
  crowd: { seconds: 0.6, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translateY(0)' }, '100%': { transform: 'translateY(-5px)' } } },
  dig: { seconds: 0.9, easing: 'ease-in-out', origin: [0.5, 0.6], frames: { '0%': { transform: 'rotate(-14deg)' }, '50%': { transform: 'rotate(14deg)' }, '100%': { transform: 'rotate(-14deg)' } } },
  drift: { seconds: 5, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translateX(-14px)' }, '100%': { transform: 'translateX(22px)' } } },
  drop: { seconds: 2.6, easing: 'ease-in', frames: { '0%': { transform: 'translateY(-190px) scale(.9,1.15)', opacity: 1 }, '62%': { transform: 'translateY(58px) scale(.92,1.12)', opacity: 1 }, '70%': { transform: 'translateY(66px) scale(1.7,.2)', opacity: 0 }, '100%': { transform: 'translateY(66px) scale(1.7,.2)', opacity: 0 } } },
  fall: { seconds: 2.4, easing: cubicBezier(0.4, 0, 0.9, 0.7), frames: { '0%': { transform: 'translateY(-150px) rotate(-14deg)' }, '100%': { transform: 'translateY(190px) rotate(26deg)' } } },
  float: { seconds: 2.8, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'translateY(8px) rotate(-14deg)' }, '100%': { transform: 'translateY(-14px) rotate(16deg)' } } },
  gallop: { seconds: 0.55, easing: 'ease-in-out', frames: { '0%': { transform: 'translateY(0) rotate(-3deg)' }, '50%': { transform: 'translateY(-6px) rotate(4deg)' }, '100%': { transform: 'translateY(0) rotate(-3deg)' } } },
  glow: { seconds: 2.4, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'scale(.94)' }, '100%': { transform: 'scale(1.06)' } } },
  hat: { seconds: 1.8, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'rotate(-3deg)' }, '100%': { transform: 'rotate(4deg)' } } },
  jit: { seconds: 0.5, easing: 'linear', frames: { '0%': { transform: 'translate(0,0)' }, '25%': { transform: 'translate(2px,-1.5px)' }, '50%': { transform: 'translate(4px,1px)' }, '75%': { transform: 'translate(1px,2px)' }, '100%': { transform: 'translate(0,0)' } } },
  key: { seconds: 0.9, easing: 'ease-in', frames: { '0%': { transform: 'translateY(0)' }, '60%': { transform: 'translateY(0)' }, '78%': { transform: 'translateY(6px)' }, '100%': { transform: 'translateY(0)' } } },
  look: { seconds: 4, easing: 'ease-in-out', frames: { '0%': { transform: 'translate(0,0)' }, '40%': { transform: 'translate(0,0)' }, '50%': { transform: 'translate(-6px,3px)' }, '90%': { transform: 'translate(-6px,3px)' }, '100%': { transform: 'translate(0,0)' } } },
  mouth: { seconds: 0.22, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'scaleY(.65)' }, '100%': { transform: 'scaleY(1.25)' } } },
  ouch: { seconds: 3, easing: 'ease-out', delay: 1, frames: { '0%': { transform: 'translate(0,0)' }, '8%': { transform: 'translate(9px,-5px) rotate(5deg)' }, '16%': { transform: 'translate(-6px,3px) rotate(-3deg)' }, '26%': { transform: 'translate(3px,-1px)' }, '36%': { transform: 'translate(0,0)' }, '100%': { transform: 'translate(0,0)' } } },
  pix: { seconds: 0.35, easing: cubicBezier(0.3, 1.6, 0.5, 1), once: true, frames: { '0%': { transform: 'scale(0)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } } },
  plunge: { seconds: 2.4, easing: 'ease-in', frames: { '0%': { transform: 'translate(0,-24px) rotate(0deg)', opacity: 1 }, '15%': { transform: 'translate(0,-24px) rotate(0deg)' }, '70%': { transform: 'translate(26px,76px) rotate(96deg)', opacity: 1 }, '85%': { transform: 'translate(28px,98px) rotate(110deg)', opacity: 0 }, '100%': { transform: 'translate(28px,98px) rotate(110deg)', opacity: 0 } } },
  puff: { seconds: 1.8, easing: 'ease-out', frames: { '0%': { transform: 'scale(1)', opacity: 0.9 }, '100%': { transform: 'translate(-16px,-24px) scale(1.7)', opacity: 0 } } },
  pulse: { seconds: 1.5, easing: 'ease-out', frames: { '0%': { transform: 'scale(.6)', opacity: 1 }, '100%': { transform: 'scale(1.7)', opacity: 0 } } },
  pulse2: { seconds: 0.8, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'scale(.88)' }, '100%': { transform: 'scale(1.08)' } } },
  ring: { seconds: 1.1, easing: 'ease-out', frames: { '0%': { transform: 'translateX(-8px)', opacity: 0 }, '40%': { opacity: 1 }, '100%': { transform: 'translateX(14px)', opacity: 0 } } },
  rise: { seconds: 2.6, easing: 'ease-out', frames: { '0%': { transform: 'translateY(16px)', opacity: 0 }, '30%': { opacity: 1 }, '100%': { transform: 'translateY(-30px)', opacity: 0 } } },
  rock: { seconds: 2, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'rotate(-3deg)' }, '100%': { transform: 'rotate(3deg)' } } },
  shake: { seconds: 0.28, easing: 'linear', frames: { '0%': { transform: 'translate(0,0) rotate(0deg)' }, '25%': { transform: 'translate(2px,-2px) rotate(2deg)' }, '50%': { transform: 'translate(-2px,1px) rotate(-2deg)' }, '75%': { transform: 'translate(1px,2px) rotate(1deg)' }, '100%': { transform: 'translate(0,0) rotate(0deg)' } } },
  sing: { seconds: 0.7, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'translateY(0) rotate(-1.5deg)' }, '100%': { transform: 'translateY(-5px) rotate(1.5deg)' } } },
  snow: { seconds: 9, easing: 'linear', frames: { '0%': { transform: 'translate(0,-290px)' }, '100%': { transform: 'translate(18px,290px)' } } },
  soar: { seconds: 9, easing: 'ease-in-out', frames: { '0%': { transform: 'translate(70px,74px)' }, '50%': { transform: 'translate(180px,34px) scale(1.15)' }, '100%': { transform: 'translate(70px,74px)' } } },
  spinslow: { seconds: 16, easing: 'linear', frames: { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } },
  sway: { seconds: 2.6, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'rotate(-4deg)' }, '100%': { transform: 'rotate(4deg)' } } },
  swim: { seconds: 14, easing: 'linear', frames: { '0%': { transform: 'translateX(-80px)' }, '100%': { transform: 'translateX(330px)' } } },
  swim2: { seconds: 18, easing: 'linear', frames: { '0%': { transform: 'translateX(330px) scaleX(-1)' }, '100%': { transform: 'translateX(-60px) scaleX(-1)' } } },
  swimm: { seconds: 1.6, easing: 'ease-in-out', frames: { '0%': { transform: 'translate(-6px,2px)' }, '50%': { transform: 'translate(8px,-4px)' }, '100%': { transform: 'translate(-6px,2px)' } } },
  twinkle: { seconds: 1.3, easing: 'ease-in-out', alternate: true, frames: { '0%': { opacity: 1 }, '100%': { opacity: 0.3 } } },
  vib: { seconds: 0.07, easing: 'linear', alternate: true, frames: { '0%': { transform: 'translateX(-1.2px)' }, '100%': { transform: 'translateX(1.2px)' } } },
  walk: { seconds: 0.45, easing: 'ease-in-out', origin: [0.5, 1], alternate: true, frames: { '0%': { transform: 'translateY(0) rotate(-3deg)' }, '100%': { transform: 'translateY(-3px) rotate(3deg)' } } },
  wave: { seconds: 0.5, easing: 'ease-in-out', alternate: true, frames: { '0%': { transform: 'scaleY(.45)' }, '100%': { transform: 'scaleY(1.1)' } } },
  wavex: { seconds: 2.4, easing: 'linear', frames: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(40px)' } } },
  wavex2: { seconds: 3, easing: 'linear', frames: { '0%': { transform: 'translateX(48px)' }, '100%': { transform: 'translateX(0)' } } },
};
