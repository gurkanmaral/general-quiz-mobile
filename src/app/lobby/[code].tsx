import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { LOBBY_COMMANDS } from '@/contracts';
import { useAccount } from '@/lib/account';
import { confirm } from '@/lib/confirm';
import { LiveStandings, PodiumActions, PodiumView, QuestionView, RevealView } from '@/components/lobby/Game';
import { GuestEntry } from '@/components/lobby/GuestEntry';
import { Reactions } from '@/components/lobby/Reactions';
import { useLobby } from '@/components/lobby/useLobby';
import { WaitingActions, WaitingRoom } from '@/components/lobby/WaitingRoom';
import { BackBar, Screen } from '@/ui/Screen';
import { Block, Button, ErrorText, Note, Skeleton } from '@/ui/kit';
import { night } from '@/ui/theme';
import { t } from '@/lib/translate';

/** The Lobby this app plays as a guest; the way in itself is a cookie. */
let guestLobby: string | null = null;

/** A Lobby (`/lobby/<code>`, FR-27–FR-34), with an account or just a name; the server sends each player their view. */
export default function LobbyScreen() {
  const params = useLocalSearchParams<{ code: string }>();
  const code = (params.code ?? '').toUpperCase();
  const { status, ready, requireSignIn } = useAccount();
  const signedOut = status === 'signedOut' || status === 'unavailable';
  const [guest, setGuest] = useState(() => guestLobby === code);
  const { connection, online, send, retry, reactions } = useLobby(code, ready ? 'account' : signedOut && guest ? 'guest' : null);
  // The guest's way in is gone (another Lobby, a server restart): ask for the name again.
  const refused = signedOut && guest && connection.status === 'gone' && Boolean(connection.refused);
  useEffect(() => {
    if (!refused) return;
    guestLobby = null;
    setGuest(false);
  }, [refused]);
  const joined = connection.status === 'joined';
  const phase = joined ? connection.state.phase : null;

  // Swiping back, the Android back button, the back arrow and Leave all ask first, then leave the Lobby.
  usePreventRemove(joined, ({ repeat }) => {
    const playing = phase === 'question' || phase === 'reveal';
    void confirm({
      title: playing ? t('Leave the game?') : t('Leave the Lobby?'),
      message: playing ? t('The game goes on without you.') : t('You can rejoin with the link while the Lobby is open.'),
      action: t('Leave'),
      cancel: t('Stay'),
    }).then((leave) => {
      if (!leave) return;
      void send(LOBBY_COMMANDS.leave);
      // Dispatching the action again would be stopped like the first time; repeat lets it through.
      repeat();
    });
  });

  const live = phase === 'question' || phase === 'reveal';
  const header = (
    <BackBar
      color={live ? night.text : undefined}
      title={live ? t('Live game') : t('Lobby {0}', code)}
      onBack={() => router.dismissTo('/lobby')}
    />
  );
  const footer = connection.status === 'joined' && (
    <>
      <Reactions state={connection.state} send={send} reactions={reactions} />
      {phase === 'waiting' && <WaitingActions state={connection.state} send={send} />}
      {phase === 'podium' && <PodiumActions state={connection.state} send={send} />}
    </>
  );

  if (!ready && !(signedOut && guest)) {
    return (
      <Screen header={header}>
        {signedOut ? (
          <GuestEntry
            code={code}
            onJoined={() => {
              guestLobby = code;
              setGuest(true);
            }}
          />
        ) : status === 'signedIn' ? (
          <Note action={{ label: t('Finish your profile'), onPress: () => requireSignIn(`/lobby/${code}`) }}>{t('Finish your profile first.')}</Note>
        ) : (
          <Skeleton count={1} height={200} label={t('Loading…')} />
        )}
      </Screen>
    );
  }
  return (
    <Screen header={header} footer={footer || undefined} ground={live ? night.ground : undefined} footerGround={live ? night.deep : undefined} bare={live}>
      {live && <StatusBar style="light" />}
      {joined && !online && <Note tone="error">{t('Reconnecting…')}</Note>}
      {connection.status === 'joining' && connection.trouble && <Note tone="error" action={{ label: t('Try again'), onPress: retry }}>{t("Couldn't connect to the Lobby. Check your connection.")}</Note>}
      {connection.status === 'joining' && !connection.trouble && <Skeleton count={2} height={200} label={t('Joining Lobby {0}', code)} />}
      {connection.status === 'gone' && (
        <Block radius={28} style={{ padding: 18, gap: 14 }}>
          <ErrorText>{connection.message}</ErrorText>
          <Button label={t('Back to Lobby')} tone="white" onPress={() => router.dismissTo('/lobby')} />
        </Block>
      )}
      {connection.status === 'joined' && connection.state.phase === 'waiting' && <WaitingRoom state={connection.state} send={send} />}
      {connection.status === 'joined' && connection.state.phase === 'question' && <QuestionView key={connection.state.question!.index} state={connection.state} send={send} />}
      {connection.status === 'joined' && connection.state.phase === 'reveal' && <RevealView state={connection.state} />}
      {connection.status === 'joined' && (connection.state.phase === 'question' || connection.state.phase === 'reveal') && <LiveStandings state={connection.state} />}
      {connection.status === 'joined' && connection.state.phase === 'podium' && <PodiumView state={connection.state} />}
    </Screen>
  );
}
