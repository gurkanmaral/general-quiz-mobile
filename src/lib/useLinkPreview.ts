import { useEffect, useState } from 'react';
import { useAccount } from './account';
import { ApiProblemError } from './api';

export type LinkState<T> = { status: 'loading' } | { status: 'error'; gone: boolean } | { status: 'ready'; data: T };

/** Loads what a link opens; again after sign-in, when the answer may differ. */
export function useLinkPreview<T>(load: (token: string) => Promise<T>, token: string): { state: LinkState<T>; reload: () => void } {
  const { status } = useAccount();
  const [state, setState] = useState<LinkState<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` loads it again.
  useEffect(() => {
    if (status === 'loading') return;
    let live = true;
    load(token).then(
      (data) => live && setState({ status: 'ready', data }),
      (caught: unknown) => live && setState({ status: 'error', gone: caught instanceof ApiProblemError && caught.status === 404 }),
    );
    return () => {
      live = false;
    };
  }, [load, token, status, attempt]);
  return { state, reload: () => setAttempt((value) => value + 1) };
}
