import { z } from 'zod';
import { LocalizedTextSchema } from './common';

// ---------------------------------------------------------------------------------------------
// What a player explores after answering: a scene drawn from data, why each option is right or
// wrong, and one unscored follow-up. The apps draw the scenes; content only fills them in.

const HexColorSchema = z.string().regex(/^#[0-9a-f]{6}$/i, 'use a colour like #ff705d');

/** Moments on a line, spaced to scale. Years before Christ are negative. */
const TimelineSceneSchema = z.object({
  type: z.literal('timeline'),
  points: z.array(z.object({ year: z.number().int(), label: LocalizedTextSchema, when: LocalizedTextSchema, main: z.boolean().optional() })).min(2).max(4),
});

/** Amounts next to each other, drawn to scale. With `sweep` the player drags a value past them. */
const CompareSceneSchema = z.object({
  type: z.literal('compare'),
  layout: z.enum(['bars', 'towers']),
  items: z.array(z.object({ label: LocalizedTextSchema, value: z.number().positive(), display: LocalizedTextSchema, main: z.boolean().optional() })).min(2).max(5),
  sweep: z.object({ label: LocalizedTextSchema, unit: z.string().min(1).max(8), max: z.number().positive(), step: z.number().positive(), passed: LocalizedTextSchema }).optional(),
});

/** One huge sign and what stands on each side of it. */
const SymbolSceneSchema = z.object({
  type: z.literal('symbol'),
  symbol: z.string().min(1).max(6),
  sides: z.array(z.object({ value: LocalizedTextSchema, label: LocalizedTextSchema })).length(2),
});

/** Two things to try; each shows what happens. */
const ChoiceSceneSchema = z.object({
  type: z.literal('choice'),
  look: z.enum(['pills', 'keys']),
  prompt: LocalizedTextSchema,
  items: z.array(z.object({ label: LocalizedTextSchema, color: HexColorSchema, result: LocalizedTextSchema })).length(2),
});

/** Somebody's own words: beside a book cover, taped into a logbook, or alone on a page. */
const QuoteSceneSchema = z.object({
  type: z.literal('quote'),
  look: z.enum(['cover', 'logbook', 'page']),
  text: LocalizedTextSchema,
  by: LocalizedTextSchema,
});

/** Rows that each tick every column. */
const ChecklistSceneSchema = z.object({
  type: z.literal('checklist'),
  columns: z.array(LocalizedTextSchema).min(2).max(5),
  rows: z.array(z.object({ label: LocalizedTextSchema, when: LocalizedTextSchema, main: z.boolean().optional() })).min(1).max(4),
});

/** Strings to pluck, in courses, e.g. [2, 2, 3]. */
const StringsSceneSchema = z.object({ type: z.literal('strings'), courses: z.array(z.number().int().min(1).max(4)).min(1).max(6) });

/** A piece with nothing to hear: how long can you listen? */
const SilenceSceneSchema = z.object({ type: z.literal('silence'), seconds: z.number().int().positive() });

const PersonSchema = z.object({ name: LocalizedTextSchema, note: LocalizedTextSchema });

/** A small family tree: one person, their children and at most one grandchild under each. */
const PeopleSceneSchema = z.object({
  type: z.literal('people'),
  root: PersonSchema,
  branches: z.array(PersonSchema.extend({ child: PersonSchema.optional() })).min(1).max(3),
});

/** Amounts as rows of shapes, one shape per `unit`. With `of`, the rest of the row stays empty. */
const CountSceneSchema = z.object({
  type: z.literal('count'),
  icon: z.enum(['triangle', 'star']),
  unit: z.number().int().positive(),
  /** What one shape stands for. */
  note: LocalizedTextSchema,
  items: z.array(z.object({ label: LocalizedTextSchema, value: z.number().positive(), of: z.number().positive().optional(), display: LocalizedTextSchema, main: z.boolean().optional() })).min(2).max(4),
});

/** Illustrated scenes for a single question. The apps hold the drawing; content only names it. */
const StageSceneSchema = z.object({
  type: z.literal('stage'),
  name: z.enum(['abba', 'didgeridoo', 'balloon', 'rain', 'memed', 'wilhelm', 'capitals', 'mercury', 'crusoe', 'violin', 'moonshot', 'emoji', 'carroll', 'anthem', 'trench', 'leave', 'mehter', 'castle', 'troy', 'bones', 'flamingo', 'dracula', 'monalisa', 'theremin', 'uyuni', 'jellyfish', 'lighthouse', 'emu']),
});

/** Scenes made for a single question. */
const SpecialSceneSchema = z.object({
  type: z.literal('special'),
  name: z.enum(['venus', 'nepal', 'blood', 'jellyfish', 'prism', 'runes', 'choir', 'boiling', 'tablet', 'nose', 'pantry', 'route', 'sax', 'particles', 'tower', 'spectrum', 'qrcode', 'prints']),
});

export const SceneSchema = z.discriminatedUnion('type', [
  TimelineSceneSchema,
  CompareSceneSchema,
  SymbolSceneSchema,
  ChoiceSceneSchema,
  QuoteSceneSchema,
  ChecklistSceneSchema,
  StringsSceneSchema,
  SilenceSceneSchema,
  PeopleSceneSchema,
  CountSceneSchema,
  SpecialSceneSchema,
  StageSceneSchema,
]);
export type Scene = z.infer<typeof SceneSchema>;

export const RevealSchema = z.object({
  /** The answer as one surprising sentence. */
  headline: LocalizedTextSchema,
  scene: SceneSchema,
  /** One line under the scene; the question's summary when absent. */
  caption: LocalizedTextSchema.optional(),
  /** Why each option is right or wrong, in option order. */
  options: z.array(LocalizedTextSchema).length(4),
  /** An unscored guess to end on. */
  followUp: z.object({
    text: LocalizedTextSchema,
    choices: z.array(LocalizedTextSchema).length(2),
    correctIndex: z.number().int().min(0).max(1),
    answer: LocalizedTextSchema,
  }),
});
export type Reveal = z.infer<typeof RevealSchema>;
