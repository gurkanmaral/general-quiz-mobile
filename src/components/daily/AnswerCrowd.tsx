import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { AvatarId } from '@/contracts';
import type { FriendAnswer } from '@/lib/friendsToday';
import { shareText, webHome } from '@/lib/share';
import { t } from '@/lib/translate';
import { Button, RingedAvatar } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';

const SHOWN_FACES = 3;

/** Who chose this option: the player first (yellow ring), then Friends. */
export function OptionFaces({ answers, me }: { answers: readonly FriendAnswer[]; /** Set when the player chose it too. */ me?: { avatar: AvatarId | null } }) {
  const names = answers.map(({ player }) => player.username).join(', ');
  return (
    <View style={styles.faces} accessible={answers.length > 0} accessibilityLabel={names}>
      {me && <RingedAvatar id={me.avatar} size={32} ring={colors.yellow} />}
      {answers.slice(0, SHOWN_FACES).map(({ player }, index) => (
        <View key={player.id} style={{ marginLeft: index || me ? -10 : 0 }}>
          <RingedAvatar id={player.avatar} size={32} />
        </View>
      ))}
      {answers.length > SHOWN_FACES && <Text style={styles.more}>+{answers.length - SHOWN_FACES}</Text>}
    </View>
  );
}

/** "You and Can got it. Elif said Wagner." */
export function crowdLine(answers: readonly FriendAnswer[], mine: boolean, options: readonly string[]): string {
  const right = answers.filter((item) => item.correct);
  const wrong = answers.find((item) => !item.correct);
  const name = right[0]?.player.username ?? '';
  let line: string;
  if (mine) line = right.length === 0 ? t('Only you got it.') : right.length === 1 ? t('You and {0} got it.', name) : t('You and {0} Friends got it.', right.length);
  else line = right.length === 0 ? t('Nobody got this one.') : right.length === 1 ? t('{0} got it.', name) : t('{0} Friends got it.', right.length);
  return wrong ? `${line} ${t('{0} said “{1}”.', wrong.player.username, options[wrong.selectedIndex] ?? '')}` : line;
}

/** A playful message to a Friend who missed what the player knew, sent with the phone's share sheet. */
export function Tease({ answers, options, question }: { answers: readonly FriendAnswer[]; options: readonly string[]; question: string }) {
  const [failed, setFailed] = useState(false);
  const target = answers.find((item) => !item.correct);
  if (!target) return null;
  const send = async () => setFailed(!(await shareText(`${t('“{0}” You said “{1}”. I knew it 😄', question, options[target.selectedIndex] ?? '')}\n${webHome}`)));
  return <Button label={failed ? t('Share failed') : t('Tease {0}', target.player.username)} tone="sky" onPress={() => void send()} />;
}

const styles = StyleSheet.create({
  faces: { flexDirection: 'row', alignItems: 'center' },
  more: { marginLeft: 5, fontFamily: fonts.bodyHeavy, fontSize: 13, color: colors.ink },
});
