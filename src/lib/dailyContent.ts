import { useEffect, useMemo, useState } from 'react';
import { DailyResponseSchema, type DailyQuestion, type DailyResponse } from '@/contracts';
import { ApiProblemError, fetchDaily } from './api';
import { storage } from './storage';
import { toKnowledgeQuestion, type KnowledgeQuestion } from './knowledge';

export const DAILY_CACHE_KEY = 'kno:daily-cache-v1';
/** Enough to cover the Library and recent days offline. */
const MAX_CACHED_DATES = 31;

type DailyCache = Record<string, DailyResponse>;

export function readDailyCache(): DailyCache {
  try {
    const raw = JSON.parse(storage.getItem(DAILY_CACHE_KEY) ?? '{}') as unknown;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const cache: DailyCache = {};
    for (const [date, value] of Object.entries(raw)) {
      const parsed = DailyResponseSchema.safeParse(value);
      if (parsed.success && parsed.data.dailyDate === date) cache[date] = parsed.data;
    }
    return cache;
  } catch {
    return {};
  }
}

/** Keeps the last API response per Daily Date, newest dates first. */
export function cacheDaily(response: DailyResponse): void {
  const next = { ...readDailyCache(), [response.dailyDate]: response };
  const kept = Object.keys(next).sort().reverse().slice(0, MAX_CACHED_DATES);
  try {
    storage.setItem(DAILY_CACHE_KEY, JSON.stringify(Object.fromEntries(kept.map((date) => [date, next[date]]))));
  } catch {
    // Storage full or blocked: the Daily still works straight from the API.
  }
}

/** The last backend response cached for a date, if any. */
export function cachedDailyQuestion(dailyDate: string): DailyQuestion | undefined {
  return readDailyCache()[dailyDate]?.question;
}

export type DailyLoad =
  | { status: 'loading' }
  | { status: 'error'; notScheduled: boolean; retry: () => void }
  | { status: 'ready'; question: KnowledgeQuestion };

/**
 * The Daily for `dailyDate`, from the backend only (no questions ship with the app). A cached
 * backend response shows at once; then the API answer replaces (and refreshes) it — unless the
 * player already answered the cached question and the API now has a different one, which is never
 * swapped in. With nothing cached, the result is `loading` until the API answers, or `error`.
 */
export function useDailyQuestion(dailyDate: string, answeredSlug?: string): DailyLoad {
  const cached = useMemo(() => {
    const question = cachedDailyQuestion(dailyDate);
    return question ? toKnowledgeQuestion(question) : undefined;
  }, [dailyDate]);
  const [fetched, setFetched] = useState<{ dailyDate: string; question: KnowledgeQuestion } | null>(null);
  const [failed, setFailed] = useState<{ dailyDate: string; notScheduled: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: bumping `attempt` (Try again) re-runs the request.
  useEffect(() => {
    const controller = new AbortController();
    setFailed(null);
    fetchDaily(dailyDate, controller.signal).then(
      (response) => {
        if (controller.signal.aborted) return;
        const keep = cachedDailyQuestion(dailyDate);
        if (answeredSlug && keep?.slug === answeredSlug && response.question.slug !== answeredSlug) return;
        cacheDaily(response);
        setFetched({ dailyDate, question: toKnowledgeQuestion(response.question) });
      },
      (caught: unknown) => {
        if (!controller.signal.aborted) setFailed({ dailyDate, notScheduled: caught instanceof ApiProblemError && caught.status === 404 });
      },
    );
    return () => controller.abort();
  }, [dailyDate, answeredSlug, attempt]);

  const question = (fetched?.dailyDate === dailyDate ? fetched.question : undefined) ?? cached;
  if (question) return { status: 'ready', question };
  if (failed?.dailyDate === dailyDate) return { status: 'error', notScheduled: failed.notScheduled, retry: () => setAttempt((value) => value + 1) };
  return { status: 'loading' };
}

/**
 * Library cards for several dates: cached backend responses, fetching (and caching) the missing
 * ones. A date stays undefined while it loads or when the backend has nothing for it.
 */
export function useDailyQuestions(dates: readonly string[]): Record<string, KnowledgeQuestion | undefined> {
  const key = dates.join(',');
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const cache = readDailyCache();
    const missing = key.split(',').filter((date) => date && !cache[date]);
    if (missing.length === 0) return;
    const controller = new AbortController();
    void Promise.allSettled(missing.map((date) => fetchDaily(date, controller.signal).then(cacheDaily))).then(() => {
      if (!controller.signal.aborted) setVersion((value) => value + 1);
    });
    return () => controller.abort();
  }, [key]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` re-reads the cache after fetches land.
  return useMemo(() => {
    const cache = readDailyCache();
    return Object.fromEntries(key.split(',').map((date) => [date, cache[date] ? toKnowledgeQuestion(cache[date].question) : undefined]));
  }, [key, version]);
}
