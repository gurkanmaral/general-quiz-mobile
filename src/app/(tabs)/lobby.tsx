import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { LobbyCodeSchema, MIXED_QUIZ_SLUG } from '@/contracts';
import { useAccount } from '@/lib/account';
import { createLobby } from '@/lib/api';
import { AppHeader, Screen } from '@/ui/Screen';
import { Block, Body, Button, Display, ErrorText, Kicker, Note, PageTitle } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import { t } from '@/lib/translate';

const CODE_LENGTH = 6;

/** What the player typed, or the code inside a pasted Lobby Link (`…/l/<code>`, `…lobby/<code>`). */
function readCode(text: string): string {
  const link = /(?:\/l|lobby)\/([a-z0-9]{6})(?![a-z0-9])/i.exec(text);
  return (link?.[1] ?? text.replace(/[^a-z0-9]/gi, '').slice(0, CODE_LENGTH)).toUpperCase();
}

function JoinCard() {
  const [code, setCode] = useState('');
  const [invalid, setInvalid] = useState(false);
  const join = () => {
    const parsed = LobbyCodeSchema.safeParse(code);
    setInvalid(!parsed.success);
    if (!parsed.success) return;
    const target = `/lobby/${parsed.data}`;
    setCode('');
    router.push(target as Href);
  };
  return (
    <Block style={styles.card}>
      <Display style={styles.title}>{t('Join a Lobby')}</Display>
      <Body>{t('Enter the code your friend sees, on web or mobile. You can paste their link too.')}</Body>
      <TextInput
        value={code}
        onChangeText={(text) => {
          setInvalid(false);
          setCode(readCode(text));
        }}
        placeholder="ABC234"
        placeholderTextColor={colors.faint}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
        returnKeyType="join"
        onSubmitEditing={join}
        accessibilityLabel={t('Lobby code')}
        style={styles.code}
      />
      {invalid && <ErrorText>{t('Check the code: it has 6 letters and numbers, and never I, O, 0 or 1.')}</ErrorText>}
      <Button label={t('Join')} size="lg" icon="arrow" disabled={code.length !== CODE_LENGTH} onPress={join} />
    </Block>
  );
}

function CreateCard() {
  const { requireSignIn } = useAccount();
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  /** Opens a Lobby on mixed topics; the Host picks another quiz in the room (FR-27). */
  const create = async () => {
    if (!requireSignIn('/lobby')) return;
    setState('busy');
    try {
      const { code } = await createLobby(MIXED_QUIZ_SLUG);
      setState('idle');
      router.push(`/lobby/${code}`);
    } catch {
      setState('failed');
    }
  };
  return (
    <Block color={colors.sky} style={styles.card}>
      <Display style={styles.title}>{t('Host a Lobby')}</Display>
      <Body>{t('Choose the quiz, number of questions and timer in the room, then invite your friends.')}</Body>
      {state === 'failed' && <ErrorText>{t("Couldn't create the Lobby. Check your connection and try again.")}</ErrorText>}
      <Button label={t('Create Lobby')} tone="ink" size="lg" busy={state === 'busy'} onPress={() => void create()} />
    </Block>
  );
}

/** The Lobby tab: join a live game with a code, or host one. The room itself is `/lobby/<code>`. */
export default function LobbyTab() {
  const { status, ready, requireSignIn } = useAccount();
  return (
    <Screen header={<AppHeader />}>
      <View style={styles.intro}>
        <Kicker>{t('Play together, live')}</Kicker>
        <PageTitle>{t('Lobby')}</PageTitle>
      </View>
      {status !== 'loading' && !ready && (
        <Note action={{ label: t('Sign in'), onPress: () => requireSignIn('/lobby') }}>{t('Join with a code and just a name. To host a Lobby you need an account.')}</Note>
      )}
      <JoinCard />
      <CreateCard />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 10, alignItems: 'flex-start' },
  card: { padding: 18, gap: 14 },
  title: { fontSize: 26, lineHeight: 30, letterSpacing: -0.7 },
  code: {
    height: 64,
    paddingHorizontal: 14,
    borderRadius: 24,
    backgroundColor: colors.panel,
    color: colors.ink,
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: 6,
    textAlign: 'center',
  },
});
