import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { GROUP_NAME_MAX_LENGTH, GroupNameSchema, type FriendsBoardRow, type Group } from '@/contracts';
import { useAccount } from '@/lib/account';
import { ApiProblemError, createGroup, fetchGroups, removeGroupMember } from '@/lib/api';
import { confirm } from '@/lib/confirm';
import { groupLink, shareText } from '@/lib/share';
import { t } from '@/lib/translate';
import { Avatar, Block, Body, Button, Display, ErrorText, LinkButton } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';

const GROUP_ERRORS: Record<string, string> = {
  'groups.invalid': t('A name has 2 to 30 characters.'),
  'groups.tooMany': t('You’re in 10 Groups already. Leave one first.'),
  'groups.full': t('This Group is full (20 players).'),
  'groups.notFound': t('This Group doesn’t exist anymore.'),
  'groups.profileIncomplete': t('Finish your profile first.'),
  rateLimited: t('You’ve made a lot of Groups. Try again later.'),
};
export const groupError = (caught: unknown, fallback: string) => (caught instanceof ApiProblemError && caught.code ? GROUP_ERRORS[caught.code] : undefined) ?? fallback;

function GroupCard({ group, onChanged }: { group: Group; onChanged: () => void }) {
  const { me } = useAccount();
  const [error, setError] = useState(false);
  const remove = async (row: { id: string; name: string }) => {
    const leaving = row.id === me?.id;
    const yes = await confirm({ title: leaving ? t('Leave {0}?', group.name) : t('Remove {0} from the Group?', row.name), message: t('They can rejoin with the link.'), action: leaving ? t('Leave Group') : t('Remove') });
    if (!yes) return;
    setError(false);
    try {
      await removeGroupMember(group.id, row.id);
      onChanged();
    } catch {
      setError(true);
    }
  };
  const memberRow = (row: FriendsBoardRow) => (
    <View key={row.player.id} style={[styles.member, row.me && styles.memberMe]}>
      <Text style={styles.rank}>{row.rank}</Text>
      <Avatar id={row.player.avatar} size={36} />
      <View style={styles.memberText}>
        <Text style={styles.memberName} numberOfLines={1}>
          {row.player.username}
          {row.me && <Text style={styles.sub}>{t(' · you')}</Text>}
        </Text>
        <Text style={styles.sub}>{row.today ? t('Today: {0} of {1} right.', row.today.score, row.today.total) : t('Hasn’t finished today')}</Text>
      </View>
      <Text style={styles.points}>{row.week.correct}</Text>
      {group.owner && !row.me && (
        <Pressable onPress={() => void remove({ id: row.player.id, name: row.player.username })} accessibilityRole="button" accessibilityLabel={t('Remove {0}', row.player.username)} hitSlop={10}>
          <Text style={styles.kick}>×</Text>
        </Pressable>
      )}
    </View>
  );
  return (
    <Block radius={28} style={styles.group}>
      <View style={styles.head}>
        <Display style={styles.name}>{group.name}</Display>
        <Button size="sm" icon="share" label={t('Invite')} onPress={() => void shareText(groupLink(group.linkToken))} />
      </View>
      {group.champion && (
        <View style={styles.champion}>
          <Text style={styles.championText}>🏆 {t('Last week’s champion: {0} · {1} right', group.champion.players.map((player) => player.username).join(', '), group.champion.correct)}</Text>
        </View>
      )}
      {group.rows.length < 2 && <Body style={styles.sub}>{t('Send the link: a race needs at least two.')}</Body>}
      {group.rows.map(memberRow)}
      <LinkButton label={t('Leave')} color={colors.muted} onPress={() => void remove({ id: me?.id ?? '', name: '' })} />
      {error && <ErrorText>{t("Couldn't save that. Try again.")}</ErrorText>}
    </Block>
  );
}

/** The player's Groups: a new race every Monday, last week's champion on top. */
export function GroupList({ today, version }: { today: string; /** Loads them again. */ version: unknown }) {
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` and `version` load the Groups again.
  useEffect(() => {
    let live = true;
    fetchGroups(today).then(
      (body) => live && setGroups(body.groups),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [today, attempt, version]);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  const create = async () => {
    const parsed = GroupNameSchema.safeParse(name);
    if (!parsed.success) return setError(GROUP_ERRORS['groups.invalid']!);
    setBusy(true);
    setError(null);
    try {
      await createGroup(parsed.data);
      setName('');
      reload();
    } catch (caught) {
      setError(groupError(caught, t("Couldn't make the Group. Try again.")));
    } finally {
      setBusy(false);
    }
  };
  if (!groups) return null;
  return (
    <View style={styles.section}>
      <Display style={styles.title}>{t('Groups')}</Display>
      {groups.map((group) => (
        <GroupCard key={group.id} group={group} onChanged={reload} />
      ))}
      <Body style={styles.lead}>{t('Start a Group: a new race every Monday, for up to 20 players.')}</Body>
      <View style={styles.new}>
        <TextInput value={name} onChangeText={setName} maxLength={GROUP_NAME_MAX_LENGTH} placeholder={t('Group name')} placeholderTextColor={colors.muted} accessibilityLabel={t('Group name')} returnKeyType="done" onSubmitEditing={() => void create()} style={styles.input} />
        <Button label={t('Create')} busy={busy} disabled={!name.trim()} onPress={() => void create()} />
      </View>
      {error && <ErrorText>{error}</ErrorText>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  title: { fontSize: 26, letterSpacing: -0.8 },
  lead: { fontSize: 14, lineHeight: 20 },
  group: { gap: 9, padding: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { flex: 1, fontSize: 21, lineHeight: 25 },
  champion: { padding: 13, borderRadius: 22, backgroundColor: colors.cream },
  championText: { fontFamily: fonts.bodyHeavy, fontSize: 14, lineHeight: 19, color: colors.ink },
  member: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 9, borderRadius: 22, backgroundColor: colors.panel },
  memberMe: { backgroundColor: colors.cream },
  memberText: { flex: 1, gap: 1 },
  memberName: { fontFamily: fonts.display, fontSize: 15.5, color: colors.ink },
  sub: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.muted },
  rank: { width: 22, textAlign: 'center', fontFamily: fonts.display, fontSize: 15, color: colors.ink },
  points: { fontFamily: fonts.display, fontSize: 21, color: colors.ink },
  kick: { fontSize: 22, lineHeight: 24, color: colors.muted },
  new: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 50, paddingHorizontal: 18, borderRadius: 25, backgroundColor: colors.white, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink },
});
