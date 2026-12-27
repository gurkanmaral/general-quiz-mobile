import { Redirect, useLocalSearchParams } from 'expo-router';

/** `/l/<code>`: a shared Lobby link opened in the app. */
export default function LobbyLinkScreen() {
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  return <Redirect href={{ pathname: '/lobby/[code]', params: { code } }} />;
}
