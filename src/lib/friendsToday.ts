import { useEffect, useState } from 'react';
import type { FriendAnswersResponse, FriendsBoardResponse } from '@/contracts';
import { fetchFriendAnswers, fetchFriendsBoard } from './api';

/**
 * The player's Friends this week and today; loaded again whenever `version` changes.
 * `undefined` while loading, null without a session (`today` null) or when it cannot load.
 */
export function useFriendsBoard(today: string | null, version: unknown = 0): FriendsBoardResponse | null | undefined {
  const [loaded, setLoaded] = useState<{ today: string; board: FriendsBoardResponse | null } | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` loads it again.
  useEffect(() => {
    if (!today) return;
    let live = true;
    fetchFriendsBoard(today).then(
      (board) => live && setLoaded({ today, board }),
      // A failed reload keeps what is already on screen.
      () => live && setLoaded((current) => (current?.today === today ? current : { today, board: null })),
    );
    return () => {
      live = false;
    };
  }, [today, version]);
  if (!today) return null;
  return loaded?.today === today ? loaded.board : undefined;
}

export type FriendAnswer = FriendAnswersResponse['answers'][number];

/** What Friends chose for one Daily question. The server tells only once the player has answered it too. */
export function useFriendAnswers(dailyDate: string, position: number, open: boolean): readonly FriendAnswer[] {
  const key = open ? `${dailyDate}/${position}` : null;
  const [loaded, setLoaded] = useState<{ key: string; answers: readonly FriendAnswer[] } | null>(null);
  useEffect(() => {
    if (!key) return;
    let live = true;
    fetchFriendAnswers(dailyDate, position).then(
      ({ answers }) => live && setLoaded({ key, answers }),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [key, dailyDate, position]);
  return key && loaded?.key === key ? loaded.answers : [];
}
