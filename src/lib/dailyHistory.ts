import type { StreakPlay } from '@/shared';
import { storage } from './storage';
import { localDateKey } from './knowledge';

/** One answered Daily, keyed in the history by its Daily Date. */
export type DailyPlay = {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
  answeredAt: string;
  /** Local date on which the player answered; later than the Daily Date for Library catch-up. */
  playedOn: string;
};

/**
 * `plays[date]` is the answer to a day's first question (all a single-question day has). A
 * five-question day keeps its other answers in `more[date][position]` and its size in
 * `sizes[date]`; a date counts as played once every question is answered (`isComplete`). Signed
 * in, the server says which dates are complete (`complete`).
 */
export type DailyHistory = {
  version: 2;
  plays: Record<string, DailyPlay>;
  more?: Record<string, Record<number, DailyPlay>>;
  sizes?: Record<string, number>;
  complete?: Record<string, true>;
};

export const HISTORY_KEY = 'kno:daily-v2';
/** Pre-v2 storage, read once for migration and left in place as a backup. */
export const LEGACY_KEY = 'curio-daily:progress-v1';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function emptyHistory(): DailyHistory {
  return { version: 2, plays: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toPlay(value: unknown, fallbackPlayedOn?: string, forcePlayedOn?: string): DailyPlay | null {
  if (!isRecord(value)) return null;
  const { questionId, selectedIndex, correct, answeredAt, playedOn } = value;
  if (typeof questionId !== 'string' || typeof selectedIndex !== 'number' || typeof correct !== 'boolean' || typeof answeredAt !== 'string') {
    return null;
  }
  const answered = new Date(answeredAt);
  const derived = Number.isNaN(answered.getTime()) ? fallbackPlayedOn : localDateKey(answered);
  const day = forcePlayedOn ?? (typeof playedOn === 'string' && DATE_PATTERN.test(playedOn) ? playedOn : derived);
  if (!day) return null;
  return { questionId, selectedIndex, correct, answeredAt, playedOn: day };
}

function hasKey(key: string): boolean {
  try {
    return storage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function readJson(key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

/**
 * Convert v1 `{ answers, catchUp }` into v2 plays. v1 `answers` were always played on their own
 * date, so their `playedOn` is the date key; catch-up plays take the local date of `answeredAt`.
 * On-time answers win over catch-up for the same date.
 */
export function migrateLegacy(value: unknown): DailyHistory {
  const history = emptyHistory();
  if (!isRecord(value)) return history;
  for (const [source, onTime] of [[value.catchUp, false], [value.answers, true]] as const) {
    if (!isRecord(source)) continue;
    for (const [date, raw] of Object.entries(source)) {
      if (!DATE_PATTERN.test(date)) continue;
      const play = toPlay(raw, date, onTime ? date : undefined);
      if (play) history.plays[date] = play;
    }
  }
  return history;
}

export function readHistory(): DailyHistory {
  const stored = readJson(HISTORY_KEY);
  if (isRecord(stored) && stored.version === 2 && isRecord(stored.plays)) {
    const history = emptyHistory();
    for (const [date, raw] of Object.entries(stored.plays)) {
      const play = DATE_PATTERN.test(date) ? toPlay(raw) : null;
      if (play) history.plays[date] = play;
    }
    if (isRecord(stored.more)) {
      for (const [date, byPosition] of Object.entries(stored.more)) {
        if (!DATE_PATTERN.test(date) || !isRecord(byPosition)) continue;
        for (const [position, raw] of Object.entries(byPosition)) {
          const play = toPlay(raw);
          const at = Number(position);
          if (play && Number.isInteger(at) && at > 0) history.more = { ...history.more, [date]: { ...history.more?.[date], [at]: play } };
        }
      }
    }
    if (isRecord(stored.sizes)) {
      for (const [date, size] of Object.entries(stored.sizes)) {
        if (DATE_PATTERN.test(date) && typeof size === 'number' && size >= 1) history.sizes = { ...history.sizes, [date]: size };
      }
    }
    return history;
  }
  // Migrate only when v2 was never written; a damaged v2 store must not be replaced by stale v1 data.
  if (hasKey(HISTORY_KEY)) return emptyHistory();
  const migrated = migrateLegacy(readJson(LEGACY_KEY));
  if (Object.keys(migrated.plays).length > 0) writeHistory(migrated);
  return migrated;
}

export function writeHistory(history: DailyHistory): void {
  try {
    storage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // The Daily still works when storage is unavailable; only persistence is lost.
  }
}

/** The answer at `position` of a day (0 = the first question). */
export function answerAt(history: DailyHistory, dailyDate: string, position: number): DailyPlay | undefined {
  return position === 0 ? history.plays[dailyDate] : history.more?.[dailyDate]?.[position];
}

/** Every answer of a day, by position. */
export function answersOf(history: DailyHistory, dailyDate: string): { position: number; play: DailyPlay }[] {
  const first = history.plays[dailyDate];
  const rest = Object.entries(history.more?.[dailyDate] ?? {}).map(([position, play]) => ({ position: Number(position), play }));
  return [...(first ? [{ position: 0, play: first }] : []), ...rest].sort((a, b) => a.position - b.position);
}

/** Whether every question of a day is answered (a day of unknown size has one question). */
export function isComplete(history: DailyHistory, dailyDate: string): boolean {
  if (history.complete) return Boolean(history.complete[dailyDate]);
  return answersOf(history, dailyDate).length >= (history.sizes?.[dailyDate] ?? 1);
}

/** Dates whose questions are all answered, oldest first. */
export function completeDays(history: DailyHistory): string[] {
  const dates = new Set([...Object.keys(history.plays), ...Object.keys(history.more ?? {})]);
  return [...dates].filter((date) => isComplete(history, date)).sort();
}

/** A copy with `play` stored at `position` of `dailyDate`, for a day of `size` questions. */
export function withAnswer(history: DailyHistory, dailyDate: string, position: number, play: DailyPlay, size: number): DailyHistory {
  const sizes = { ...history.sizes, [dailyDate]: size };
  if (position === 0) return { ...history, sizes, plays: { ...history.plays, [dailyDate]: play } };
  return { ...history, sizes, more: { ...history.more, [dailyDate]: { ...history.more?.[dailyDate], [position]: play } } };
}

/** Complete days only, each on the date its last question was answered. */
export function streakPlays(history: DailyHistory): StreakPlay[] {
  return completeDays(history).map((dailyDate) => ({
    dailyDate,
    playedOn: answersOf(history, dailyDate).map(({ play }) => play.playedOn).sort().at(-1) ?? '',
  }));
}
