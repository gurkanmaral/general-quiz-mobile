import { StyleSheet, Text, View } from 'react-native';
import { LOBBY_COMMANDS, LOBBY_TEAMS, type LobbyState, type LobbyTeam } from '@/contracts';
import { t } from '@/lib/translate';
import { Chip, PressBlock } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import type { Send } from './useLobby';

const TEAM_COLORS: Record<LobbyTeam, string> = { blue: '#6cbcff', coral: '#ff8a7a' };
export const teamName = (team: LobbyTeam) => (team === 'blue' ? t('Blue team') : t('Coral team'));

export const TeamChip = ({ team }: { team: LobbyTeam }) => <Chip label={teamName(team)} color={TEAM_COLORS[team]} />;

/** Both teams' average points, best first. */
export function TeamBoard({ state }: { state: LobbyState }) {
  if (!state.teams) return null;
  return (
    <View style={styles.board} accessibilityLabel={t('Teams')}>
      {state.teams.map((row) => (
        <View key={row.team} style={[styles.team, { backgroundColor: TEAM_COLORS[row.team] }]} accessible>
          <Text style={styles.name}>{teamName(row.team)}</Text>
          <Text style={styles.score}>{row.score}</Text>
          <Text style={styles.sub}>{row.players === 1 ? t('1 player, average') : t('{0} players, average', row.players)}</Text>
        </View>
      ))}
    </View>
  );
}

/** The player's own team, changeable until the game starts. */
export function TeamPick({ state, send }: { state: LobbyState; send: Send }) {
  const mine = state.players.find((player) => player.id === state.me)?.team;
  return (
    <View style={styles.pick} accessibilityRole="radiogroup" accessibilityLabel={t('Your team')}>
      {LOBBY_TEAMS.map((team) => {
        const on = team === mine;
        return (
          <PressBlock key={team} outerStyle={styles.pickOuter} radius={22} flat haptic="select" color={on ? TEAM_COLORS[team] : colors.panel} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => !on && void send(LOBBY_COMMANDS.team, { team })} style={styles.pickButton}>
            <Text style={styles.name}>{teamName(team)}</Text>
          </PressBlock>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flexDirection: 'row', gap: 8 },
  team: { flex: 1, padding: 14, borderRadius: 24 },
  name: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.ink },
  score: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -1.2, color: colors.ink },
  sub: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.ink },
  pick: { flexDirection: 'row', gap: 8 },
  pickOuter: { flex: 1 },
  pickButton: { height: 46, alignItems: 'center', justifyContent: 'center' },
});
