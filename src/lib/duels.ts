import type { DuelSummary } from '@/contracts';
import { ApiProblemError } from './api';
import { t } from './translate';

const DUEL_ERRORS: Record<string, string> = {
  'duels.notFriend': t('You’re not Friends. Add them to play again.'),
  'duels.quizNotFound': t("This quiz isn't available."),
  rateLimited: t("You've started a lot of Duels. Try again later."),
};
export const duelError = (caught: unknown) => (caught instanceof ApiProblemError && caught.code ? DUEL_ERRORS[caught.code] : undefined) ?? t("Couldn't start the Duel. Try again.");

export const opponentName = (duel: DuelSummary) => duel.opponent?.username ?? t('Whoever opens the link');
export const isMyTurn = (duel: DuelSummary) => !duel.outcome && duel.mine.answered < duel.total;
