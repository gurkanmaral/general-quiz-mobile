import { t } from '@/lib/translate';
import { useProgress } from '@/lib/progress';
import { BackBar, Screen } from '@/ui/Screen';
import { LibraryList, StreakCard, WeekStrip } from '@/components/daily/Week';

/** The Library (`/library`, opened from Today): Streak, the last five days and missed Dailies. */
export default function LibraryScreen() {
  const { reload } = useProgress();
  return (
    <Screen header={<BackBar title={t('Library')} />} onRefresh={reload}>
      <StreakCard />
      <WeekStrip />
      <LibraryList />
    </Screen>
  );
}
