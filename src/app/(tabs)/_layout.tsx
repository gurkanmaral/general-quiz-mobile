import { type BottomTabBarProps, Tabs } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptics } from '@/lib/haptics';
import { Icon, type IconName } from '@/ui/kit';
import { colors, fonts } from '@/ui/theme';
import { t } from '@/lib/translate';

const TABS: { name: string; label: string; icon: IconName }[] = [
  { name: 'index', label: t('Today'), icon: 'today' },
  { name: 'quizzes', label: t('Quizzes'), icon: 'quizzes' },
  { name: 'lobby', label: t('Lobby'), icon: 'lobby' },
  { name: 'library', label: t('Library'), icon: 'library' },
  { name: 'profile', label: t('Profile'), icon: 'profile' },
];

/** The web's nav as a white bottom bar; the active tab sits in a green pill. */
function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const tab = TABS.find((item) => item.name === route.name);
        if (!tab) return null;
        const focused = state.index === index;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            haptics.select();
            navigateToTab(route.key);
          }
        };
        return (
          <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={tab.label} style={styles.tab}>
            <View style={[styles.pill, focused && styles.pillOn]}>
              <Icon name={tab.icon} size={21} strokeWidth={2} color={focused ? colors.ink : TAB_IDLE} />
            </View>
            <Text style={[styles.label, focused && styles.labelOn]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.label }} />
      ))}
    </Tabs>
  );
}

/** Idle tab text and icons: 4.6:1 on white. */
const TAB_IDLE = '#66726c';

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 8, borderTopWidth: 2, borderTopColor: colors.panel, backgroundColor: colors.white },
  tab: { flex: 1, alignItems: 'center', gap: 4 },
  pill: { width: 54, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: colors.lime },
  label: { fontFamily: fonts.bodyBold, fontSize: 11, color: TAB_IDLE },
  labelOn: { fontFamily: fonts.bodyHeavy, color: colors.ink },
});
