import { router, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ProfileAward, ProfileResponse } from '@/contracts';
import { useAccount } from '@/lib/account';
import { equipTitle, fetchProfile } from '@/lib/api';
import { useNotifications } from '@/lib/notifications';
import { useProgress } from '@/lib/progress';
import { rarityText } from '@/components/Unlocks';
import { AppHeader, Screen } from '@/ui/Screen';
import { Block, Body, Button, Display, Icon, Kicker, LinkButton, Note, PageTitle, PressBlock, RingedAvatar, Skeleton } from '@/ui/kit';
import { Island } from '@/ui/islands/Island';
import { colors, fonts, islandFor, islandPages, islands, type IslandKey } from '@/ui/theme';
import { localize, serverText, t } from '@/lib/translate';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; profile: ProfileResponse };

type CollectedAward = { award: ProfileAward; quiz: string; island: IslandKey };

/** Stamps never sit quite straight. */
const TILTS = [-7, 5, -3, 8, -5, 4];

const kindText = (award: ProfileAward) => (award.kind === 'badge' ? t('Badge') : t('Title'));

/** One stamp of the passport; tapping it tells what it is for, or how to earn it. */
function Stamp({ item, tilt, equipped, busy, onEquip }: { item: CollectedAward; tilt: number; equipped: boolean; busy: boolean; onEquip: (slug: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const { award, quiz, island } = item;
  const name = localize(award.name);
  const label = `${name} (${kindText(award)}${award.earned ? '' : t(', not earned yet')})`;
  return (
    <View style={styles.stamp}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: open }} style={styles.stampPress}>
        <View style={[styles.discRing, equipped && styles.discEquipped]}>
          {award.earned ? (
            <View style={[styles.disc, { backgroundColor: islandPages[island], transform: [{ rotate: `${tilt}deg` }] }]}>
              <View style={styles.discInner}>
                <Text style={styles.discIcon}>{award.icon}</Text>
                <Text style={styles.discName} numberOfLines={3} maxFontSizeMultiplier={1.15}>
                  {name}
                </Text>
              </View>
            </View>
          ) : (
            <View style={[styles.disc, styles.discEmpty]}>
              <Text style={[styles.discName, styles.discNameEmpty]} numberOfLines={4} maxFontSizeMultiplier={1.15}>
                {name}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.stampSub}>
          {kindText(award)} · {quiz}
        </Text>
        {!open && <Text style={styles.stampMore}>{award.earned ? t('Details') : t('How to earn it')}</Text>}
      </Pressable>
      {open && (
        <View style={styles.stampDetail}>
          <Body style={styles.stampText}>{award.earned ? localize(award.description) : serverText(award.howToEarn ?? '')}</Body>
          <Body style={styles.stampText}>{rarityText(award.rarity)}</Body>
        </View>
      )}
      {award.kind === 'title' && award.earned && (
        <Button size="sm" tone={equipped ? 'lime' : 'sky'} label={equipped ? t('Equipped ✓') : t('Equip')} accessibilityLabel={equipped ? t('Unequip {0}', name) : t('Equip {0}', name)} disabled={busy} onPress={() => onEquip(equipped ? null : award.slug)} />
      )}
    </View>
  );
}

/** The unearned stamp with the fewest right answers to go. */
function NearestStamp({ item }: { item: CollectedAward }) {
  const { award, quiz, island } = item;
  return (
    <View style={[styles.nearest, { backgroundColor: islands[island].tint }]}>
      <View style={styles.nearestText}>
        <Display style={styles.nearestTitle}>{t('Nearest stamp: {0}', localize(award.name))}</Display>
        <Body style={styles.stampText}>{award.remaining === 1 ? t('{0}: 1 more right answer.', quiz) : t('{0}: {1} more right answers.', quiz, award.remaining ?? 0)}</Body>
      </View>
      <Button size="sm" label={t('Play')} onPress={() => router.push(`/play/${award.quizSlug}` as Href)} />
    </View>
  );
}

function MenuLink({ label, detail, href, badge }: { label: string; detail: string; href: Href; badge?: number }) {
  return (
    <PressBlock onPress={() => router.push(href)} accessibilityRole="link" accessibilityLabel={badge ? t('{0}, {1} unread', label, badge) : label} style={styles.menu}>
      <View style={styles.menuBody}>
        <Display style={styles.menuLabel}>{label}</Display>
        <Body style={styles.menuDetail}>{detail}</Body>
      </View>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      ) : null}
      <Icon name="arrow" size={20} />
    </PressBlock>
  );
}

/** The Profile tab (FR-20): name, avatar, Title, Streak and the Badge/Title collection. */
export default function ProfileScreen() {
  const { status, ready, refresh, openSignIn } = useAccount();
  const { today } = useProgress();
  const { unread } = useNotifications();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    let live = true;
    fetchProfile(today).then(
      (profile) => live && setState({ status: 'ready', profile }),
      () => live && setState({ status: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [ready, today, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const onEquip = async (slug: string | null) => {
    if (state.status !== 'ready' || busy) return;
    setBusy(true);
    setError(null);
    try {
      const { title } = await equipTitle(slug);
      setState({ status: 'ready', profile: { ...state.profile, title } });
      void refresh();
    } catch {
      setError(t("Couldn't change your Title. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const all: CollectedAward[] = state.status === 'ready' ? state.profile.quizzes.flatMap((quiz) => quiz.awards.map((award) => ({ award, quiz: localize(quiz.title), island: islandFor(quiz.category) }))) : [];
  const earned = all.filter((item) => item.award.earned);
  const locked = all.filter((item) => !item.award.earned);
  const nearest = locked.filter((item) => item.award.remaining).sort((a, b) => a.award.remaining! - b.award.remaining!)[0];

  if (!ready) {
    return (
      <Screen header={<AppHeader />}>
        <View style={styles.intro}>
          <Kicker>{t('Your profile')}</Kicker>
          <PageTitle>{t('Profile')}</PageTitle>
        </View>
        <Block radius={28} style={styles.signedOut}>
          <View style={styles.signedOutArt}>
            <Island category="World" scale={0.8} detail />
          </View>
          <Display style={styles.signedOutTitle}>{t('Keep your streak everywhere.')}</Display>
          <Body>{t('Sign in to save your Library, play quizzes, earn badges and titles, and add Friends.')}</Body>
          <Button label={status === 'signedIn' ? t('Finish your profile') : t('Sign in or create an account')} tone="ink" size="lg" disabled={status === 'loading'} onPress={() => openSignIn(status === 'signedIn' ? 'profile' : 'signIn', '/profile')} />
        </Block>
        <MenuLink label={t('Daily reminder')} detail={t('Get a nudge when the new question is out')} href="/settings" />
        <LinkButton label="Privacy · Gizlilik" color={colors.ink} onPress={() => router.push('/privacy')} />
      </Screen>
    );
  }

  return (
    <Screen header={<AppHeader />} onRefresh={retry}>
      {state.status === 'loading' && <Skeleton count={3} height={110} label={t('Loading your profile')} />}
      {state.status === 'error' && (
        <Note tone="error" action={{ label: t('Try again'), onPress: retry }}>{t("Couldn't load your profile.")}</Note>
      )}
      {state.status === 'ready' && (
        <>
          <View style={styles.id}>
            <Pressable onPress={() => openSignIn('profile', '/profile')} accessibilityRole="button" accessibilityLabel={t('Change your avatar or Username')} style={styles.idAvatar}>
              <RingedAvatar id={state.profile.avatar} size={104} width={6} />
            </Pressable>
            <Display style={styles.idName} accessibilityRole="header">
              {state.profile.username}
            </Display>
            {state.profile.title ? (
              <View style={styles.wearing}>
                <Text style={styles.idText}>{t('Wearing')}</Text>
                <View style={styles.titleChip}>
                  <Text style={styles.titleText}>
                    {state.profile.title.icon} {localize(state.profile.title.name)}
                  </Text>
                </View>
                <LinkButton label={t('Show no Title')} color={colors.ink} disabled={busy} onPress={() => void onEquip(null)} />
              </View>
            ) : (
              <Text style={styles.idText}>{t('No Title equipped. Unlock one in a quiz, then equip it here.')}</Text>
            )}
            <View style={styles.stats}>
              {[
                { label: t('Streak'), value: state.profile.streak.current },
                { label: t('Best streak'), value: state.profile.streak.best },
                { label: t('Stamps'), value: earned.length },
              ].map((stat) => (
                <View key={stat.label} accessible>
                  <Text style={styles.idText}>{stat.label}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                </View>
              ))}
            </View>
          </View>
          {error && <Note tone="error">{error}</Note>}
          <View style={styles.passport}>
            {all.length === 0 ? (
              <Body>{t('Play a quiz to start your collection.')}</Body>
            ) : (
              <>
                <Display style={styles.collectionTitle} accessibilityRole="header">
                  {earned.length === 0 ? t('Your passport is still empty') : earned.length === 1 ? t('1 stamp in your passport') : t('{0} stamps in your passport', earned.length)}
                </Display>
                <Text style={styles.collected}>{t('{0} of {1} collected', earned.length, all.length)}</Text>
                {earned.length === 0 ? (
                  <Body>{t('Nothing earned yet. Answer well in a quiz to unlock your first Badge.')}</Body>
                ) : (
                  <View style={styles.stamps}>
                    {earned.map((item, index) => (
                      <Stamp key={item.award.slug} item={item} tilt={TILTS[index % TILTS.length]!} equipped={state.profile.title?.slug === item.award.slug} busy={busy} onEquip={(slug) => void onEquip(slug)} />
                    ))}
                  </View>
                )}
                {nearest && <NearestStamp item={nearest} />}
                {locked.length > 0 && (
                  <>
                    <Display style={styles.moreTitle} accessibilityRole="header">
                      {t('Still to earn')} · {locked.length}
                    </Display>
                    <View style={styles.stamps}>
                      {locked.map((item) => (
                        <Stamp key={item.award.slug} item={item} tilt={0} equipped={false} busy={busy} onEquip={() => {}} />
                      ))}
                    </View>
                  </>
                )}
              </>
            )}
          </View>
          <View style={styles.menuList}>
            <MenuLink label={t('Notifications')} detail={t('Requests, nudges and Lobby invites')} href="/notifications" badge={unread} />
            <MenuLink label={t('Settings')} detail={t('Daily reminder, account, nudges, sign out')} href="/settings" />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 12, alignItems: 'flex-start' },
  signedOut: { padding: 20, gap: 12 },
  signedOutArt: { alignSelf: 'center', marginTop: -6, marginBottom: -14 },
  signedOutTitle: { fontSize: 30, lineHeight: 33, letterSpacing: -1 },
  id: { gap: 14, padding: 24, borderRadius: 36, backgroundColor: colors.yellow, alignItems: 'flex-start' },
  idAvatar: { transform: [{ rotate: '-4deg' }] },
  idName: { fontSize: 44, lineHeight: 48, letterSpacing: -2 },
  idText: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.ink },
  wearing: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  titleChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.white },
  titleText: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.ink },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 26, rowGap: 10 },
  statValue: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46, letterSpacing: -1.8, color: colors.ink },
  passport: { gap: 14, padding: 20, borderRadius: 36, backgroundColor: colors.white },
  collected: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.muted },
  stamps: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 22, marginTop: 6 },
  stamp: { width: '50%', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  stampPress: { alignItems: 'center', gap: 8 },
  discRing: { padding: 4, borderRadius: 72, borderWidth: 4, borderColor: 'transparent' },
  discEquipped: { borderColor: colors.blue },
  disc: { width: 126, height: 126, borderRadius: 63, borderWidth: 4, borderColor: colors.ink, padding: 6 },
  discInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, padding: 6, borderRadius: 60, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.ink },
  discEmpty: { alignItems: 'center', justifyContent: 'center', padding: 14, borderWidth: 2.5, borderStyle: 'dashed', borderColor: '#6b7a72' },
  discIcon: { fontSize: 29, lineHeight: 36 },
  discName: { fontFamily: fonts.display, fontSize: 13, lineHeight: 15, letterSpacing: -0.3, textAlign: 'center', color: colors.ink },
  discNameEmpty: { color: '#4d5a54' },
  stampSub: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, textAlign: 'center', color: colors.ink },
  stampMore: { fontFamily: fonts.bodyHeavy, fontSize: 12.5, color: colors.blue },
  stampDetail: { gap: 4 },
  stampText: { fontSize: 13, lineHeight: 18 },
  nearest: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 28 },
  nearestText: { flex: 1, gap: 2 },
  nearestTitle: { fontSize: 18, lineHeight: 21 },
  moreTitle: { fontSize: 22, marginTop: 8 },
  menuList: { gap: 10 },
  menu: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  menuBody: { flex: 1, gap: 2 },
  menuLabel: { fontSize: 20 },
  menuDetail: { fontSize: 13, color: colors.muted },
  badge: { minWidth: 24, height: 24, paddingHorizontal: 6, borderRadius: 12, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: fonts.bodyBlack, fontSize: 11, color: colors.ink },
  collectionTitle: { fontSize: 29, lineHeight: 32, letterSpacing: -1.2 },
});
