import { Pressable, StyleSheet, Text, View } from 'react-native';
import { haptics } from '@/lib/haptics';
import { colors, fonts } from '@/ui/theme';

/** A few moments of a scene, side by side. */
export function Steps({ labels, value, onChange }: { labels: readonly string[]; value: number; onChange: (at: number) => void }) {
  return (
    <View style={styles.row}>
      {labels.map((label, at) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityState={{ selected: at === value }}
          onPress={() => {
            haptics.select();
            onChange(at);
          }}
          style={[styles.step, at === value && styles.on]}
          testID={`step-${at + 1}`}
        >
          <Text style={[styles.text, at === value && styles.textOn]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  step: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderRadius: 24, backgroundColor: colors.panel },
  on: { backgroundColor: colors.ink },
  text: { fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.ink },
  textOn: { color: colors.white },
});
