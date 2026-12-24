import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { GUEST_NAME_MAX_LENGTH, GuestNameSchema } from '@/contracts';
import { useAccount } from '@/lib/account';
import { ApiProblemError, joinLobbyAsGuest } from '@/lib/api';
import { t } from '@/lib/translate';
import { Block, Body, Button, Display, ErrorText, Field, LinkButton } from '@/ui/kit';
import { JOIN_ERRORS } from './useLobby';

/** Without an account a name is enough to play this Lobby. */
export function GuestEntry({ code, onJoined }: { code: string; onJoined: () => void }) {
  const { requireSignIn } = useAccount();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    const parsed = GuestNameSchema.safeParse(name);
    if (!parsed.success) return setError(t('A name has 2 to 20 characters.'));
    setBusy(true);
    setError(null);
    try {
      await joinLobbyAsGuest(code, parsed.data);
      onJoined();
    } catch (caught) {
      const problem = caught instanceof ApiProblemError ? caught.code : undefined;
      setError((problem && JOIN_ERRORS[problem]) ?? t("Couldn't join this Lobby."));
      setBusy(false);
    }
  };
  return (
    <Block radius={32} style={styles.card}>
      <Display style={styles.title} accessibilityRole="header">
        {t('What should we call you?')}
      </Display>
      <Body>{t('Pick a name and play. No account needed.')}</Body>
      <Field label={t('Your name')} value={name} onChangeText={setName} maxLength={GUEST_NAME_MAX_LENGTH} autoCorrect={false} returnKeyType="join" onSubmitEditing={() => void submit()} />
      {error && <ErrorText>{error}</ErrorText>}
      <Button size="lg" label={t('Play as a guest')} busy={busy} disabled={!name.trim()} onPress={() => void submit()} testID="guest-join" />
      <Body>{t('Have an account?')}</Body>
      <LinkButton label={t('Sign in')} onPress={() => requireSignIn(`/lobby/${code}`)} />
    </Block>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 14 },
  title: { fontSize: 32, lineHeight: 35, letterSpacing: -1.2 },
});
