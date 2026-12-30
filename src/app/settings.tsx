import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { DELETE_ACCOUNT_CONFIRMATION } from '@/contracts';
import { nameWithTitle, useAccount } from '@/lib/account';
import { confirm } from '@/lib/confirm';
import { fetchSocialSettings, updateSocialSettings } from '@/lib/api';
import { ReminderCard } from '@/components/ReminderCard';
import { BackBar, Screen } from '@/ui/Screen';
import { Avatar, Block, Body, Button, Display, ErrorText, Field, Kicker, LinkButton, Note, PageTitle } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import { t } from '@/lib/translate';

type SocialSetting = 'receiveNudges' | 'shareAnswers';

/** Receiving Nudges (FR-24) and showing Friends one's answers can each be turned off. */
function SocialSettings() {
  const [value, setValue] = useState<Record<SocialSetting, boolean> | null>(null);
  const [failed, setFailed] = useState<SocialSetting | null>(null);
  useEffect(() => {
    let live = true;
    fetchSocialSettings().then(
      (settings) => live && setValue(settings),
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);
  const toggle = async (name: SocialSetting, next: boolean) => {
    if (!value) return;
    const previous = value;
    setValue({ ...value, [name]: next });
    setFailed(null);
    try {
      setValue(await updateSocialSettings({ [name]: next }));
    } catch {
      setValue(previous);
      setFailed(name);
    }
  };
  const card = (name: SocialSetting, title: string, detail: string) => (
    <Block key={name} style={styles.card}>
      <View style={styles.toggleRow}>
        <View style={styles.toggleText}>
          <Display style={styles.toggleTitle}>{title}</Display>
          <Body style={styles.muted}>{detail}</Body>
        </View>
        <Switch value={value?.[name] ?? false} disabled={value === null} onValueChange={(next) => void toggle(name, next)} trackColor={{ true: colors.lime, false: colors.stone }} thumbColor={colors.white} accessibilityLabel={title} />
      </View>
      {failed === name && <ErrorText>{t("Couldn't save this setting. Try again.")}</ErrorText>}
    </Block>
  );
  return (
    <>
      {card('receiveNudges', t('Receive Nudges'), t("Friends can remind you when you haven't played today. No emails, ever."))}
      {card('shareAnswers', t('Show Friends my answers'), t('Friends see which option you chose, only after answering the same question themselves.'))}
    </>
  );
}

function DeleteAccount() {
  const { deleteAccount } = useAccount();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirmed = typed.trim().toUpperCase() === DELETE_ACCOUNT_CONFIRMATION;
  const submit = async () => {
    if (!confirmed || busy) return;
    setBusy(true);
    setError('');
    try {
      await deleteAccount();
    } catch {
      setBusy(false);
      setError(t("Couldn't delete your account right now. Nothing was deleted — try again."));
    }
  };
  return (
    <Block color={colors.blush} style={styles.card}>
      <Display style={styles.toggleTitle}>{t('Delete account')}</Display>
      <Body>{t('Deletes your account, Username, Streak and Library for good. This cannot be undone.')}</Body>
      {!open ? (
        <Button label={t('Delete account…')} tone="coral" onPress={() => setOpen(true)} />
      ) : (
        <View style={styles.form}>
          <Field label={t('Type {0} to confirm', DELETE_ACCOUNT_CONFIRMATION)} value={typed} onChangeText={setTyped} autoCapitalize="characters" autoCorrect={false} />
          {error ? <ErrorText>{error}</ErrorText> : null}
          <View style={styles.row}>
            <Button label={busy ? t('Deleting…') : t('Delete my account')} tone="coral" busy={busy} disabled={!confirmed} onPress={() => void submit()} />
            <LinkButton
              label={t('Cancel')}
              onPress={() => {
                setOpen(false);
                setTyped('');
                setError('');
              }}
            />
          </View>
        </View>
      )}
    </Block>
  );
}

/** Settings: account details, profile, Nudges, sign out and Delete account (FR-4). */
export default function SettingsScreen() {
  const { me, ready, signOut, openSignIn, requireSignIn } = useAccount();
  if (!ready || !me) {
    return (
      <Screen header={<BackBar title={t('Settings')} />}>
        <View style={styles.intro}>
          <Kicker>{t('On this phone')}</Kicker>
          <PageTitle>{t('Settings')}</PageTitle>
        </View>
        <ReminderCard />
        <Note action={{ label: t('Sign in'), onPress: () => requireSignIn('/settings') }}>{t('Sign in to change your account, Friends and Nudges.')}</Note>
      </Screen>
    );
  }
  return (
    <Screen header={<BackBar title={t('Settings')} />}>
      <View style={styles.intro}>
        <Kicker>{t('Your account')}</Kicker>
        <PageTitle>{t('Settings')}</PageTitle>
      </View>
      <Block radius={28} style={styles.account}>
        <Avatar id={me.avatar} size="lg" />
        <View style={styles.accountText}>
          <Display style={styles.accountName}>{nameWithTitle(me.username ?? '', me.title)}</Display>
          <Text style={styles.email}>{me.email}</Text>
        </View>
      </Block>
      <View style={styles.actions}>
        <Button label={t('Change Username or avatar')} tone="white" onPress={() => openSignIn('profile', '/settings')} />
        <Button
          label={t('Sign out')}
          tone="white"
          onPress={() =>
            void confirm({ title: t('Sign out?'), message: t('Your Streak and Library stay saved on your account.'), action: t('Sign out') }).then((yes) => {
              if (!yes) return;
              void signOut();
              router.dismissTo('/');
            })
          }
        />
      </View>
      <ReminderCard />
      <SocialSettings />
      <DeleteAccount />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 12, alignItems: 'flex-start' },
  account: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  accountText: { flex: 1, gap: 4 },
  accountName: { fontSize: 22 },
  email: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  actions: { gap: 10 },
  card: { padding: 16, gap: 12 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  toggleText: { flex: 1, gap: 4 },
  toggleTitle: { fontSize: 20 },
  muted: { fontSize: 13, lineHeight: 19, color: colors.muted },
  form: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
