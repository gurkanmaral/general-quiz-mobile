import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { KnowledgeQuestion } from '@/lib/knowledge';
import type { FriendAnswer } from '@/lib/friendsToday';
import { haptics } from '@/lib/haptics';
import { shareText, webHome } from '@/lib/share';
import { localize, t } from '@/lib/translate';
import { OptionFaces, Tease } from '@/components/daily/AnswerCrowd';
import { ReportQuestion } from '@/components/ReportQuestion';
import { Body, Button, Display, Label } from '@/ui/kit';
import { colors, fonts, islandFor, islands, night } from '@/ui/theme';
import { SceneView, isNight } from './scenes';

type Tab = 'see' | 'why' | 'next';

/**
 * After the answer: See it (a scene), Why? (each option and who chose it) and What about this?
 * (an unscored guess). A question without a written reveal shows its summary and facts in the
 * same frame.
 */
export function RevealView({ question, selected, friends, me, returnTo }: { question: KnowledgeQuestion; selected: number; friends: readonly FriendAnswer[]; /** Set when signed in: marks the player's own pick. */ me?: { avatar: FriendAnswer['player']['avatar'] | null }; returnTo: string }) {
  const { reveal } = question;
  const [tab, setTab] = useState<Tab>('see');
  const tabs: { key: Tab; label: string }[] = [
    { key: 'see', label: t('See it') },
    { key: 'why', label: reveal ? t('Why?') : t('Who said what') },
    ...(reveal ? [{ key: 'next' as const, label: t('And this?') }] : []),
  ];
  return (
    <View style={styles.root}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {tabs.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === item.key }}
            onPress={() => {
              haptics.select();
              setTab(item.key);
            }}
            style={[styles.tab, tab === item.key && styles.tabOn]}
            testID={`reveal-${item.key}`}
          >
            <Text style={styles.tabText} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Animated.View key={tab} entering={FadeIn.duration(200)}>
        {tab === 'see' ? <See question={question} /> : tab === 'why' ? <Why question={question} selected={selected} friends={friends} me={me} /> : reveal && <FollowUp followUp={reveal.followUp} />}
      </Animated.View>
      <View style={styles.report}>
        <ReportQuestion key={question.id} questionSlug={question.id} source="daily" returnTo={returnTo} />
      </View>
    </View>
  );
}

function See({ question }: { question: KnowledgeQuestion }) {
  const { reveal } = question;
  const island = islandFor(question.category);
  const dark = Boolean(reveal && isNight(reveal.scene));
  const ink = dark ? night.text : colors.ink;
  return (
    <View style={[styles.panel, { backgroundColor: dark ? night.ground : colors.white }]}>
      {reveal ? (
        <SceneView scene={reveal.scene} island={island} />
      ) : (
        <View style={styles.facts}>
          {question.facts.map((fact) => (
            <View key={fact.label} style={[styles.fact, { backgroundColor: islands[island].tint }]} accessible>
              <Label language={question.language}>{fact.label}</Label>
              <Display style={styles.factValue}>{fact.value}</Display>
              <Body style={styles.factDetail}>{fact.detail}</Body>
            </View>
          ))}
        </View>
      )}
      <Text style={[styles.caption, { color: ink }]}>{reveal?.caption ? localize(reveal.caption) : question.summary}</Text>
      <Pressable onPress={() => void WebBrowser.openBrowserAsync(question.sourceUrl)} accessibilityRole="link" hitSlop={10}>
        <Text style={[styles.source, { color: dark ? night.soft : colors.muted }]}>{t('Source: {0}', question.sourceLabel)}</Text>
      </Pressable>
    </View>
  );
}

function Why({ question, selected, friends, me }: { question: KnowledgeQuestion; selected: number; friends: readonly FriendAnswer[]; me?: { avatar: FriendAnswer['player']['avatar'] | null } }) {
  const notes = question.reveal?.options;
  // The right answer and the player's own miss are open from the start.
  const [open, setOpen] = useState<readonly number[]>([question.correctIndex, selected]);
  return (
    <View style={[styles.panel, styles.why, { backgroundColor: colors.white }]}>
      {question.options.map((option, index) => {
        const right = index === question.correctIndex;
        const mine = index === selected;
        const crowd = friends.filter((item) => item.selectedIndex === index);
        const shown = Boolean(notes) && open.includes(index);
        return (
          <Pressable
            key={option}
            disabled={!notes}
            accessibilityRole={notes ? 'button' : undefined}
            accessibilityState={notes ? { expanded: shown } : undefined}
            onPress={() => {
              haptics.select();
              setOpen(shown ? open.filter((at) => at !== index) : [...open, index]);
            }}
            style={[styles.row, { backgroundColor: right ? colors.correct : mine ? colors.blush : colors.panel }]}
            testID={`why-${index + 1}`}
          >
            <View style={styles.rowHead}>
              <Text style={styles.rowLabel}>{option}</Text>
              {right || mine ? <Text style={[styles.rowTag, { color: right ? colors.up : colors.down }]}>{right ? t('Correct') : t('Your pick')}</Text> : notes && !shown && <Text style={[styles.rowTag, { color: colors.muted }]}>{t('Why not?')}</Text>}
              {(crowd.length > 0 || (mine && me)) && <OptionFaces answers={crowd} me={mine ? me : undefined} />}
            </View>
            {shown && <Text style={styles.rowNote}>{localize(notes![index]!)}</Text>}
          </Pressable>
        );
      })}
      {selected === question.correctIndex && <Tease answers={friends} options={question.options} question={question.question} />}
    </View>
  );
}

function FollowUp({ followUp }: { followUp: NonNullable<KnowledgeQuestion['reveal']>['followUp'] }) {
  const [guess, setGuess] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const choices = followUp.choices.map((choice) => localize(choice));
  const longest = Math.max(...choices.map((choice) => choice.length));
  const long = longest > 9;
  const ask = async () => setFailed(!(await shareText(`${localize(followUp.text)}\n${choices.map((choice, at) => `${String.fromCharCode(65 + at)}) ${choice}`).join('\n')}\n\nKNO. ${webHome}`)));
  return (
    <View style={[styles.panel, { backgroundColor: colors.cream }]}>
      <Display style={styles.guessTitle}>{localize(followUp.text)}</Display>
      <View style={styles.guesses}>
        {choices.map((choice, at) => {
          const right = guess !== null && at === followUp.correctIndex;
          const wrong = guess === at && !right;
          return (
            <Pressable
              key={choice}
              disabled={guess !== null}
              accessibilityRole="button"
              onPress={() => {
                if (at === followUp.correctIndex) haptics.correct();
                else haptics.tap();
                setGuess(at);
              }}
              style={({ pressed }) => [styles.guess, { backgroundColor: right ? colors.up : wrong ? colors.blush : colors.white, opacity: pressed ? 0.7 : 1 }]}
              testID={`guess-${at + 1}`}
            >
              <Display style={[long ? styles.guessLong : longest > 5 ? styles.guessWord : styles.guessShort, right && { color: colors.white }, wrong && { color: colors.down }]} numberOfLines={long ? 3 : 1} adjustsFontSizeToFit>
                {choice}
              </Display>
            </Pressable>
          );
        })}
      </View>
      {guess === null ? (
        <Body style={styles.guessHint}>{t('No points, no streak. Just say what you feel.')}</Body>
      ) : (
        <Animated.View entering={FadeIn.duration(300)} style={styles.payoff}>
          <Text style={styles.payoffTitle} accessibilityLiveRegion="polite">
            {guess === followUp.correctIndex ? t('You knew it: {0}', choices[followUp.correctIndex]!) : t('Surprising, but: {0}', choices[followUp.correctIndex]!)}
          </Text>
          <Body style={styles.payoffText}>{localize(followUp.answer)}</Body>
          <Button tone="white" icon="share" label={failed ? t('Share failed') : t('Ask a friend this one')} onPress={() => void ask()} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  tabs: { flexDirection: 'row', gap: 6, padding: 4, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.45)' },
  tab: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  tabOn: { backgroundColor: colors.white },
  tabText: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.ink },
  panel: { gap: 16, padding: 20, borderRadius: 32 },
  caption: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23 },
  source: { fontFamily: fonts.bodyBold, fontSize: 13, textDecorationLine: 'underline' },
  report: { paddingHorizontal: 6 },
  facts: { gap: 10 },
  fact: { gap: 4, padding: 16, borderRadius: 22 },
  factValue: { fontSize: 28, lineHeight: 33 },
  factDetail: { fontSize: 14, lineHeight: 20 },
  why: { gap: 8, padding: 14 },
  row: { gap: 6, minHeight: 56, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 11, borderRadius: 22 },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowLabel: { flex: 1, fontFamily: fonts.bodyHeavy, fontSize: 16, lineHeight: 20, color: colors.ink },
  rowTag: { fontFamily: fonts.bodyHeavy, fontSize: 13 },
  rowNote: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  guessTitle: { fontSize: 25, lineHeight: 29, letterSpacing: -0.9 },
  guesses: { flexDirection: 'row', gap: 10 },
  guess: { flex: 1, minHeight: 104, padding: 12, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  guessShort: { fontSize: 32, lineHeight: 39, letterSpacing: -1 },
  guessWord: { fontSize: 23, lineHeight: 29, letterSpacing: -0.6 },
  guessLong: { textAlign: 'center', fontSize: 19, lineHeight: 24 },
  guessHint: { fontFamily: fonts.bodyBold },
  payoff: { gap: 10 },
  payoffTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 25, letterSpacing: -0.5, color: colors.ink },
  payoffText: { fontSize: 16, lineHeight: 23 },
});
