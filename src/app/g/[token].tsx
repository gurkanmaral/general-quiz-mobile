import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useAccount } from '@/lib/account';
import { fetchGroupPreview, joinGroup } from '@/lib/api';
import { t } from '@/lib/translate';
import { useLinkPreview } from '@/lib/useLinkPreview';
import { groupError } from '@/components/friends/Groups';
import { BackBar, Screen } from '@/ui/Screen';
import { Avatar, Block, Body, Button, Display, ErrorText, Kicker, Note, Skeleton } from '@/ui/kit';

/** kno://g/<token>: a Group's invite link. */
export default function GroupInviteScreen() {
  const { token = '' } = useLocalSearchParams<{ token: string }>();
  const { ready, requireSignIn } = useAccount();
  const { state, reload } = useLinkPreview(fetchGroupPreview, token);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const join = async () => {
    if (!requireSignIn(`/g/${token}`)) return;
    setBusy(true);
    setError(null);
    try {
      await joinGroup(token);
      router.replace('/friends');
    } catch (caught) {
      setBusy(false);
      setError(groupError(caught, t("Couldn't join. Try again.")));
    }
  };
  return (
    <Screen header={<BackBar title={t('Group')} onBack={() => router.replace('/')} />}>
      {state.status === 'loading' && <Skeleton count={1} height={320} />}
      {state.status === 'error' && (
        <Note tone="error" action={state.gone ? undefined : { label: t('Try again'), onPress: reload }}>
          {state.gone ? t('This Group doesn’t exist anymore.') : t("Couldn't open the link. Check your connection.")}
        </Note>
      )}
      {state.status === 'ready' && (
        <Block radius={32} style={styles.card}>
          <Avatar id={state.data.owner.avatar} size="xl" />
          <Kicker>{t('Group')}</Kicker>
          <Display style={styles.title} accessibilityRole="header">
            {state.data.name}
          </Display>
          <Body>
            {state.data.members === 1
              ? t('{0} invites you to a weekly race: right answers in the daily questions, from Monday to Sunday.', state.data.owner.username)
              : t('{0} and {1} more race every week: right answers in the daily questions, from Monday to Sunday.', state.data.owner.username, state.data.members - 1)}
          </Body>
          {error && <ErrorText>{error}</ErrorText>}
          {state.data.joined ? <Button size="lg" label={t('Open your Groups')} onPress={() => router.replace('/friends')} /> : <Button size="lg" label={ready ? t('Join the Group') : t('Sign in and join')} busy={busy} onPress={() => void join()} />}
          <Button tone="sky" label={t('Today’s questions')} onPress={() => router.replace('/')} />
        </Block>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 22, gap: 14 },
  title: { fontSize: 36, lineHeight: 39, letterSpacing: -1.4 },
});
