import { memo, useEffect, useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageStyle, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { fonts } from '@/ui/theme';
import art from './stageArt.json';
import { STAGE_IMAGES } from './stageImages';
import { MOTIONS } from './stageMotion';

// Plays the illustrated scenes in stageArt.json. Still shapes are pictures, or are drawn once into
// small SVG layers; whatever moves is a view around its layers, so the phone moves pictures instead of redrawing them.
// `{{name}}` in the art is a value the scene sets, e.g. a colour, a position or a word.

export type StageValues = Readonly<Record<string, string | number | boolean>>;
export type StageName = keyof typeof art;

/** x, y, width, height */
type Box = readonly [number, number, number, number];
type Shape = readonly [tag: string, attributes: Readonly<Record<string, string | number>>, inside?: string | readonly Shape[]];
type Layer = { b: Box; s: readonly Shape[] };
/** A painted layer, see stageImages.ts. */
type Picture = { b: Box; img: string };
/** Hides whatever leaves its box. */
type Window = { b: Box; x: 1; c: readonly Node[] };
type Marching = { b: Box; m: Shape };
type Group = {
  b: Box;
  /** Motion name, its delay in seconds, and the box it turns around. */
  a?: string;
  d?: number;
  o?: Box;
  /** A fixed turning point instead. */
  to?: readonly number[];
  t?: string;
  p?: string;
  /** CSS transition. */
  ms?: string;
  /** Only there while this value is true. */
  i?: string;
  c: readonly Node[];
};
type Node = Layer | Picture | Window | Marching | Group;

const WIDTH = 358;
/** Unless the scene says otherwise. */
const HEIGHT = 290;
const HOLE = /\{\{(\w+)\}\}/g;

const fill = (text: string, values: StageValues) => text.replace(HOLE, (_, name: string) => String(values[name] ?? ''));

const FONTS: Record<string, string> = { 600: fonts.bodyBold, 700: fonts.bodyHeavy, 800: fonts.bodyBlack };
const JAPANESE = /[\u3000-\u9fff]/;

function draw(shape: Shape, key: number, values: StageValues): ReactNode {
  const [tag, raw, inside] = shape;
  const props: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(raw)) props[name] = typeof value === 'string' ? fill(value, values) : value;
  switch (tag) {
    case 'path':
      return <Path key={key} {...props} />;
    case 'rect':
      return <Rect key={key} {...props} />;
    case 'circle':
      return <Circle key={key} {...props} />;
    case 'ellipse':
      return <Ellipse key={key} {...props} />;
    case 'g':
      return (
        <G key={key} {...props}>
          {(inside as readonly Shape[]).map((child, at) => draw(child, at, values))}
        </G>
      );
    case 'text': {
      const { fontWeight, ...rest } = props;
      const words = fill(inside as string, values);
      return (
        <SvgText key={key} {...rest} {...(JAPANESE.test(words) ? { fontWeight: 'bold' } : { fontFamily: FONTS[String(fontWeight)] })}>
          {words}
        </SvgText>
      );
    }
  }
}

/** `x` and `y` are where the parent's own box starts; `zoom` is how much larger than drawn it all is. */
const placed = ([bx, by, w, h]: Box, x: number, y: number, zoom: number): ViewStyle => ({ position: 'absolute', left: (bx - x) * zoom, top: (by - y) * zoom, width: w * zoom, height: h * zoom });

const Still = memo(function Still({ layer, x, y, zoom, values }: { layer: Layer; x: number; y: number; zoom: number; /** Only when the layer has holes. */ values: StageValues | null }) {
  const [bx, by, w, h] = layer.b;
  return (
    <View style={placed(layer.b, x, y, zoom)}>
      <Svg width={w * zoom} height={h * zoom} viewBox={`${bx} ${by} ${w} ${h}`}>
        {layer.s.map((shape, at) => draw(shape, at, values ?? {}))}
      </Svg>
    </View>
  );
});

const holes = new WeakMap<object, boolean>();
function hasHoles(node: object): boolean {
  const known = holes.get(node);
  if (known !== undefined) return known;
  const found = JSON.stringify(node).includes('{{');
  holes.set(node, found);
  return found;
}

const Painted = memo(function Painted({ picture, x, y, zoom }: { picture: Picture; x: number; y: number; zoom: number }) {
  return <Image source={STAGE_IMAGES[picture.img]} fadeDuration={0} style={placed(picture.b, x, y, zoom) as ImageStyle} />;
});

type Moves = { x: number; y: number; turn: number; scaleX: number; scaleY: number };

/** Reads "translate(4px,2px) rotate(3deg) scale(.6)"; always answers in the same shape so it can animate. */
function readMoves(text: string): Moves {
  const moves: Moves = { x: 0, y: 0, turn: 0, scaleX: 1, scaleY: 1 };
  for (const [, name, list] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [first = 0, second] = list!.split(/[ ,]+/).map(Number.parseFloat);
    if (name === 'translate') [moves.x, moves.y] = [first, second ?? 0];
    else if (name === 'translateX') moves.x = first;
    else if (name === 'translateY') moves.y = first;
    else if (name === 'rotate') moves.turn = first;
    else if (name === 'scale') [moves.scaleX, moves.scaleY] = [first, second ?? first];
    else if (name === 'scaleX') moves.scaleX = first;
    else if (name === 'scaleY') moves.scaleY = first;
  }
  return moves;
}
const toTransform = ({ x, y, turn, scaleX, scaleY }: Moves, zoom: number) => [{ translateX: x * zoom }, { translateY: y * zoom }, { rotate: `${turn}deg` }, { scaleX }, { scaleY }];

/** `rotate(-4 170 170)`: the point a drawing is turned around, when it isn't its corner. */
const pivotOf = (text: string) => /rotate\(\S+ (\S+) (\S+)\)/.exec(text)?.slice(1).map(Number);

const motionStyles = new Map<string, object>();
function motionStyle(name: string, delay: number | undefined, zoom: number): object | null {
  const motion = MOTIONS[name];
  if (!motion) return null;
  const key = `${name} ${delay} ${zoom.toFixed(3)}`;
  const known = motionStyles.get(key);
  if (known) return known;
  const frames = Object.fromEntries(
    Object.entries(motion.frames).map(([at, frame]) => [at, { ...(frame.transform && { transform: toTransform(readMoves(frame.transform), zoom) }), ...(frame.opacity !== undefined && { opacity: frame.opacity }) }]),
  );
  const style = {
    animationName: frames,
    animationDuration: `${motion.seconds}s`,
    animationTimingFunction: motion.easing,
    animationDelay: `${delay ?? motion.delay ?? 0}s`,
    animationIterationCount: motion.once ? 1 : 'infinite',
    animationDirection: motion.alternate ? 'alternate' : 'normal',
    animationFillMode: 'both',
  };
  motionStyles.set(key, style);
  return style;
}

const transitions = new Map<string, object>();
/** Reads "transform .8s cubic-bezier(.3,1.3,.5,1), opacity .2s". */
function transitionStyle(text: string): object {
  const known = transitions.get(text);
  if (known) return known;
  const parts = [...text.matchAll(/(transform|opacity) ([\d.]+)s(?: (cubic-bezier\([^)]*\)|[a-z-]+))?/g)];
  const style = {
    transitionProperty: parts.map((part) => part[1]),
    transitionDuration: parts.map((part) => `${part[2]}s`),
    transitionTimingFunction: parts.map((part) => {
      const curve = /\(([^)]*)\)/.exec(part[3] ?? '')?.[1]?.split(',').map(Number);
      return curve ? cubicBezier(curve[0]!, curve[1]!, curve[2]!, curve[3]!) : (part[3] ?? 'ease');
    }),
  };
  transitions.set(text, style);
  return style;
}

type Drawn = { values: StageValues; x: number; y: number; zoom: number; still: boolean };

const NONE: StageValues = {};
const answers = new WeakMap<Group, boolean>();
/** Whether a group, or anything in it, depends on the scene's values. */
function listens(group: Group): boolean {
  let answer = answers.get(group);
  if (answer === undefined) {
    answer = /\{\{|"i":/.test(JSON.stringify(group));
    answers.set(group, answer);
  }
  return answer;
}

/** Drawn again only when its own values can change: dragging a slider would otherwise redraw the whole scene. */
const Moving = memo(function Moving({ group, values, x, y, zoom, still }: Drawn & { group: Group }) {
  const [bx, by] = group.b;
  const style: ViewStyle[] = [placed(group.b, x, y, zoom)];
  const moves = group.t ? readMoves(fill(group.t, values)) : null;
  // A fixed size goes into the measurements of everything inside: scaling a view up blurs it on iOS.
  const size = moves && moves.scaleX > 0 && moves.scaleX === moves.scaleY && !group.t!.includes('{{') ? moves.scaleX : 1;
  if (moves) {
    const pivot = pivotOf(group.t!);
    const own = size === 1 ? moves : { ...moves, scaleX: 1, scaleY: 1 };
    style.push({ transform: toTransform(own, zoom), transformOrigin: [((pivot?.[0] ?? 0) - bx) * zoom * size, ((pivot?.[1] ?? 0) - by) * zoom * size, 0] });
    if (size !== 1) style.push({ left: (bx * size - x) * zoom, top: (by * size - y) * zoom, width: group.b[2] * zoom * size, height: group.b[3] * zoom * size });
  }
  if (group.p) style.push({ opacity: Number(fill(group.p, values)) });
  const name = group.a && fill(group.a, values);
  const motion = name && !still ? motionStyle(name, group.d, zoom) : null;
  if (motion && group.o) {
    const [ox, oy, ow, oh] = group.o;
    const [ax, ay] = MOTIONS[name as string]!.origin ?? [0.5, 0.5];
    style.push({ transformOrigin: group.to ? [(group.to[0]! - bx) * zoom, (group.to[1]! - by) * zoom, 0] : [(ox + ow * ax - bx) * zoom, (oy + oh * ay - by) * zoom, 0] }, motion);
  }
  if (group.ms && !still) style.push(transitionStyle(fill(group.ms, values)));
  const children = <Nodes nodes={group.c} values={values} x={bx} y={by} zoom={zoom * size} still={still} />;
  if (!motion && !group.ms && !group.a) return <View style={style}>{children}</View>;
  return <Animated.View style={style}>{children}</Animated.View>;
});

/** Dots running along a line. */
function March({ node, x, y, zoom, still }: { node: Marching; x: number; y: number; zoom: number; still: boolean }) {
  const [step, setStep] = useState(0);
  // The dash can't move as a view, so it redraws: 16 steps a second are plenty for a dotted trail.
  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setStep((at) => (at + 1) % 11), 60);
    return () => clearInterval(timer);
  }, [still]);
  const [tag, attributes] = node.m;
  return <Still layer={{ b: node.b, s: [[tag, { ...attributes, strokeDashoffset: -step }]] }} x={x} y={y} zoom={zoom} values={null} />;
}

function Nodes({ nodes, values, x, y, zoom, still }: Drawn & { nodes: readonly Node[] }) {
  return nodes.map((node, at) => {
    if ('s' in node) return <Still key={at} layer={node} x={x} y={y} zoom={zoom} values={hasHoles(node) ? values : null} />;
    if ('img' in node) return <Painted key={at} picture={node} x={x} y={y} zoom={zoom} />;
    if ('x' in node)
      return (
        <View key={at} style={[placed(node.b, x, y, zoom), styles.window]}>
          <Nodes nodes={node.c} values={values} x={node.b[0]} y={node.b[1]} zoom={zoom} still={still} />
        </View>
      );
    if ('m' in node) return <March key={at} node={node} x={x} y={y} zoom={zoom} still={still} />;
    if (node.i && !values[node.i]) return null;
    return <Moving key={at} group={node} values={listens(node) ? values : NONE} x={x} y={y} zoom={zoom} still={still} />;
  });
}

/** One scene, as wide as its parent. */
export function Stage({ name, label, values }: { name: StageName; label: string; values: StageValues }) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const { bg, h = HEIGHT, c } = art[name] as unknown as { bg: string; h?: number; c: readonly Node[] };
  return (
    <View style={[styles.stage, { aspectRatio: WIDTH / h, backgroundColor: fill(bg, values) }]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={label} testID={`stage-${name}`}>
      {width > 0 && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Nodes nodes={c} values={values} x={0} y={0} zoom={width / WIDTH} still={still} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { overflow: 'hidden' },
  window: { overflow: 'hidden' },
});
