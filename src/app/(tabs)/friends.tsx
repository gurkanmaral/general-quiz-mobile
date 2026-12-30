import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { UsernameSchema, type Friend, type FriendRequest, type FriendsResponse } from '@/contracts';
import { nameWithTitle, useAccount } from '@/lib/account';
import { ApiProblemError, acceptFriendRequest, dismissFriendRequest, fetchFriends, nudgeFriend, removeFriend, sendFriendRequest } from '@/lib/api';
import { confirm } from '@/lib/confirm';
import { useFriendsBoard } from '@/lib/friendsToday';
import { useProgress } from '@/lib/progress';
import { friendLink, nudgeLink, shareText } from '@/lib/share';
import { DuelList, DuelPicker } from '@/components/friends/Duels';
import { GroupList } from '@/components/friends/Groups';
import { FriendsInvite } from '@/components/friends/FriendsInvite';
import { Regatta, raceHeadline } from '@/components/friends/Regatta';
import { AppHeader, Screen } from '@/ui/Screen';
import { Avatar, Block, Body, Button, Chip, Display, ErrorText, Field, Note, PageTitle, Skeleton } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import { t } from '@/lib/translate';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: FriendsResponse };

const SEND_ERRORS: Record<string, string> = {
  'social.playerNotFound': t('No player with that Username.'),
  'social.self': t("That's you!"),
  'social.alreadyFriends': t("You're already Friends."),
  'social.profileIncomplete': t('Finish your profile first.'),
  rateLimited: t("You've sent a lot of Friend Requests. Try again later."),
};

function RequestRow({ request, incoming, busy, onAccept, onDismiss }: { request: FriendRequest; incoming: boolean; busy: boolean; onAccept: () => void; onDismiss: () => void }) {
  const name = request.player.username;
  return (
    <Block style={styles.row}>
      <Avatar id={request.player.avatar} />
      <View style={styles.rowName}>
        <Text style={styles.rowUser} numberOfLines={1}>
          {nameWithTitle(name, request.player.title)}
        </Text>
        <Text style={styles.rowSub}>{incoming ? t('wants to be Friends') : t('Request sent')}</Text>
      </View>
      <View style={styles.rowActions}>
        {incoming && <Button size="sm" label={t('Accept')} disabled={busy} onPress={onAccept} accessibilityLabel={t('Accept {0}', name)} />}
        <Button size="sm" tone="white" label={incoming ? t('Decline') : t('Cancel')} disabled={busy} onPress={onDismiss} accessibilityLabel={incoming ? t('Decline {0}', name) : t('Cancel request to {0}', name)} />
      </View>
    </Block>
  );
}

function FriendRow({ friend, busy, onRemove, onNudge }: { friend: Friend; busy: boolean; onRemove: () => void; onNudge: () => void }) {
  const [picking, setPicking] = useState(false);
  const askRemove = () =>
    void confirm({ title: t('Remove {0}?', friend.username), message: t("You'll stop seeing each other's streaks. You can add them again later."), action: t('Remove Friend') }).then((yes) => {
      if (yes) onRemove();
    });
  return (
    <Block style={styles.friend}>
      <View style={styles.friendTop}>
        <Avatar id={friend.avatar} />
        <View style={styles.rowName}>
          <Text style={styles.rowUser} numberOfLines={1}>
            {nameWithTitle(friend.username, friend.title)}
          </Text>
          <View style={styles.status}>
            <Chip label={`⚡ ${friend.streak}`} color={colors.lime} />
            {(friend.sharedStreak ?? 0) > 0 && <Chip label={`🤝 ${friend.sharedStreak}`} color={colors.cream} />}
            <Chip label={friend.playedToday ? t('✓ Played today') : t('Not yet today')} color={friend.playedToday ? colors.mint : colors.white} dashed={!friend.playedToday} />
          </View>
        </View>
      </View>
      <View style={styles.friendActions}>
        {friend.canNudge && <Button size="sm" label={t('👋 Nudge')} disabled={busy} onPress={onNudge} accessibilityLabel={t('Nudge {0}', friend.username)} />}
        {!friend.playedToday && friend.nudged && <Chip label={t('Nudged ✓')} color={colors.sky} />}
        <Button size="sm" tone="sky" label={t('⚔️ Duel')} onPress={() => setPicking(true)} accessibilityLabel={t('Duel with {0}', friend.username)} />
        <Button size="sm" tone="white" label="⋯" disabled={busy} onPress={askRemove} accessibilityLabel={t('Remove {0}', friend.username)} />
      </View>
      <DuelPicker friend={friend} visible={picking} onClose={() => setPicking(false)} />
    </Block>
  );
}

/** Friends (FR-21–FR-23): add by Username or friend link, requests, Friends and Nudges. */
export default function FriendsScreen() {
  const { ready, status, openSignIn, requireSignIn } = useAccount();
  const { today } = useProgress();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState('');
  const [note, setNote] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    fetchFriends(today).then(
      (data) => live && setState({ status: 'ready', data }),
      () => live && setState({ status: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [ready, today, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  // Coming back to the tab: someone may have played meanwhile.
  useFocusEffect(reload);
  const scroll = useRef<ScrollViewInstance>(null);
  const addY = useRef(0);
  const board = useFriendsBoard(ready ? today : null, attempt);
  const racing = board && board.rows.length > 1 ? board.rows : null;

  const act = async (action: () => Promise<unknown>, failure: string) => {
    setBusy(true);
    setNote(null);
    try {
      await action();
      reload();
    } catch {
      setNote({ text: failure, error: true });
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    const parsed = UsernameSchema.safeParse(username);
    if (!parsed.success) {
      setNote({ text: parsed.error.issues[0]?.message ?? t('Check the Username.'), error: true });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const result = await sendFriendRequest({ username: parsed.data });
      setUsername('');
      setNote({ text: result.status === 'friends' ? t('You and {0} are now Friends.', result.player.username) : t('Friend Request sent to {0}.', result.player.username), error: false });
      reload();
    } catch (caught) {
      const code = caught instanceof ApiProblemError ? caught.code : undefined;
      setNote({ text: (code && SEND_ERRORS[code]) ?? t("Couldn't send the request. Try again."), error: true });
    } finally {
      setBusy(false);
    }
  };

  const nudge = async (friend: Friend) => {
    setBusy(true);
    setNote(null);
    try {
      await nudgeFriend(friend.id, today);
      setNote({ text: t('Nudged {0}.', friend.username), error: false });
    } catch (caught) {
      const code = caught instanceof ApiProblemError ? caught.code : undefined;
      setNote({
        text:
          code === 'social.alreadyPlayed'
            ? t('{0} already played today.', friend.username)
            : code === 'social.alreadyNudged'
              ? t('You already nudged {0} today.', friend.username)
              : code === 'rateLimited'
                ? t("You've sent a lot of Nudges. Try again later.")
                : t("Couldn't nudge. Try again."),
        error: true,
      });
    } finally {
      setBusy(false);
      reload();
    }
  };

  const share = (which: 'friend' | 'nudge') => {
    if (state.status !== 'ready') return;
    const token = state.data.linkToken;
    void shareText(which === 'friend' ? t('Add me on KNO.: {0}', friendLink(token)) : t("Today's KNO. questions are waiting: {0}", nudgeLink(token)));
  };

  if (!ready) {
    return (
      <Screen header={<AppHeader />} bare>
        <PageTitle>{t('Friends')}</PageTitle>
        <FriendsInvite signedIn={status === 'signedIn'} onSignUp={() => openSignIn('signUp', '/friends')} onSignIn={() => requireSignIn('/friends')} />
      </Screen>
    );
  }

  // Without Friends the first thing to do is adding one; later it moves out of the way.
  const alone = state.status === 'ready' && state.data.friends.length === 0;
  const addFriend = (
    <View
      onLayout={(event) => {
        addY.current = event.nativeEvent.layout.y;
      }}
    >
      <Block radius={28} style={styles.add}>
        <Display style={styles.addTitle}>{t('Add a Friend')}</Display>
        <Field label={t('Username')} placeholder={t('Their Username')} autoCapitalize="none" autoCorrect={false} returnKeyType="send" value={username} onChangeText={setUsername} onSubmitEditing={() => void submit()} />
        <Button label={t('Send request')} disabled={busy || !username.trim()} onPress={() => void submit()} />
        <View style={styles.linkBox}>
          <Body style={styles.linkText}>{t('Or share your friend link — whoever opens it can add you.')}</Body>
          <Button label={t('Share friend link')} tone="white" size="sm" icon="share" disabled={state.status !== 'ready'} onPress={() => share('friend')} />
        </View>
        <View style={styles.linkBox}>
          <Body style={styles.linkText}>{t("Nudge anyone, anywhere: your Nudge Link opens today's question and says it's from you.")}</Body>
          <Button label={t('Share Nudge Link')} tone="white" size="sm" icon="share" disabled={state.status !== 'ready'} onPress={() => share('nudge')} />
        </View>
      </Block>
    </View>
  );

  return (
    <Screen scrollRef={scroll} header={<AppHeader />} onRefresh={reload}>
      <View style={styles.intro}>
        {racing ? (
          <Display style={styles.headline} accessibilityRole="header">
            {raceHeadline(racing)}
          </Display>
        ) : (
          <PageTitle>{t('Friends')}</PageTitle>
        )}
        <Body>{racing ? t('The race ends on Sunday night.') : t("See who played today, nudge the ones who haven't, and settle it in a Duel.")}</Body>
        {state.status === 'ready' && !alone && <Button size="sm" tone="white" label={t('Add a Friend')} onPress={() => scroll.current?.scrollTo({ y: addY.current - 12, animated: true })} />}
      </View>
      {note && (note.error ? <ErrorText>{note.text}</ErrorText> : <Note tone="success">{note.text}</Note>)}
      {alone && addFriend}
      {state.status === 'loading' && <Skeleton count={3} height={110} label={t('Loading your Friends')} />}
      {state.status === 'error' && (
        <Note tone="error" action={{ label: t('Try again'), onPress: reload }}>{t("Couldn't load your Friends.")}</Note>
      )}
      {state.status === 'ready' && (
        <>
          {state.data.incoming.length > 0 && (
            <View style={styles.section}>
              <Display style={styles.sectionTitle}>{t('Friend Requests')}</Display>
              {state.data.incoming.map((request) => (
                <RequestRow
                  key={request.id}
                  request={request}
                  incoming
                  busy={busy}
                  onAccept={() => void act(() => acceptFriendRequest(request.id), t("Couldn't accept. Try again."))}
                  onDismiss={() => void act(() => dismissFriendRequest(request.id), t("Couldn't decline. Try again."))}
                />
              ))}
            </View>
          )}
          {racing && <Regatta rows={racing} />}
          <DuelList />
          <GroupList today={today} version={attempt} />
          <View style={styles.section}>
            <Display style={styles.sectionTitle}>{t('Your Friends')}</Display>
            {state.data.friends.length === 0 ? (
              <Note>{t('No Friends yet. Add someone by Username or share your link.')}</Note>
            ) : (
              state.data.friends.map((friend) => (
                <FriendRow key={friend.id} friend={friend} busy={busy} onNudge={() => void nudge(friend)} onRemove={() => void act(() => removeFriend(friend.id), t("Couldn't remove. Try again."))} />
              ))
            )}
          </View>
          {state.data.outgoing.length > 0 && (
            <View style={styles.section}>
              <Display style={styles.sectionTitle}>{t('Sent requests')}</Display>
              {state.data.outgoing.map((request) => (
                <RequestRow key={request.id} request={request} incoming={false} busy={busy} onAccept={() => {}} onDismiss={() => void act(() => dismissFriendRequest(request.id), t("Couldn't cancel. Try again."))} />
              ))}
            </View>
          )}
          {!alone && addFriend}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 12, alignItems: 'flex-start' },
  headline: { fontSize: 33, lineHeight: 36, letterSpacing: -1.4 },
  add: { padding: 18, gap: 12 },
  addTitle: { fontSize: 24, letterSpacing: -0.7 },
  linkBox: { gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line, alignItems: 'flex-start' },
  linkText: { fontSize: 14, lineHeight: 20 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 26, letterSpacing: -0.8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  rowName: { flex: 1, gap: 6 },
  rowUser: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  rowSub: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.muted },
  rowActions: { gap: 4 },
  friend: { padding: 12, gap: 12 },
  friendTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  status: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  friendActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, justifyContent: 'flex-end' },
});
