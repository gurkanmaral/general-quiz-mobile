import { useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { haptics } from '@/lib/haptics';
import { colors, fonts, night } from '@/ui/theme';

const KNOB = 30;

/** A thumb-sized slider, on a dark scene unless `light`. Screen readers step it with swipe up and down. */
export function Slider({ label, display, value, min = 0, max, step, light, onChange }: { label: string; /** The value as text, e.g. "225 °C". */ display: string; value: number; min?: number; max: number; step: number; light?: boolean; onChange: (value: number) => void }) {
  const [width, setWidth] = useState(0);
  const set = (next: number) => {
    const rounded = Math.min(max, Math.max(min, min + Math.round((next - min) / step) * step));
    if (rounded !== value) onChange(rounded);
  };
  const drag = (event: GestureResponderEvent) => {
    if (width > KNOB) set(min + ((event.nativeEvent.locationX - KNOB / 2) / (width - KNOB)) * (max - min));
  };
  const x = ((value - min) / (max - min)) * Math.max(0, width - KNOB);
  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <Text style={[styles.label, light && { color: colors.ink }]}>{label}</Text>
        <Text style={[styles.label, light && { color: colors.ink }]}>{display}</Text>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: display }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => set(value + (event.nativeEvent.actionName === 'increment' ? 1 : -1) * Math.max(step, (max - min) / 10))}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Dragging the knob must not turn into scrolling the page.
        onResponderTerminationRequest={() => false}
        onResponderGrant={(event) => {
          haptics.select();
          drag(event);
        }}
        onResponderMove={drag}
        style={styles.touch}
        testID="scene-slider"
      >
        <View pointerEvents="none" style={[styles.track, light && { backgroundColor: colors.panel }]}>
          <View style={[styles.fill, { width: x + KNOB / 2 }]} />
        </View>
        <View pointerEvents="none" style={[styles.knob, { left: x }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 2 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { flexShrink: 1, fontFamily: fonts.bodyHeavy, fontSize: 14, color: night.text, fontVariant: ['tabular-nums'] },
  touch: { height: 44, justifyContent: 'center' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: night.fill },
  fill: { height: '100%', backgroundColor: colors.coral },
  knob: { position: 'absolute', top: 7, width: KNOB, height: KNOB, borderRadius: KNOB / 2, borderWidth: 5, borderColor: colors.white, backgroundColor: colors.coral },
});
