import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const MIN = 0;
const MAX = 20;

// Small reusable button: Pressable gives us the `pressed` state for feedback.
function CounterButton({ label, onPress, disabled, variant = 'primary' }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const [count, setCount] = useState(0);

  // Functional updates: rapid taps never read a stale value.
  const increment = () => setCount((c) => Math.min(MAX, c + 1));
  const decrement = () => setCount((c) => Math.max(MIN, c - 1));
  const reset = () => setCount(0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Counter</Text>
      <Text style={styles.count} accessibilityLiveRegion="polite">
        {count}
      </Text>

      <View style={styles.row}>
        <CounterButton label="−" onPress={decrement} disabled={count <= MIN} />
        <CounterButton label="Reset" onPress={reset} disabled={count === 0} variant="secondary" />
        <CounterButton label="+" onPress={increment} disabled={count >= MAX} />
      </View>
      <Text style={styles.hint}>
        Range {MIN} – {MAX}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f8fafc' },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  count: { fontSize: 72, fontWeight: '800', color: '#4f46e5', marginVertical: 16 },
  row: { flexDirection: 'row', gap: 12 },
  button: {
    minWidth: 64,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
  },
  secondary: { backgroundColor: '#e0e7ff' },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.35 },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  secondaryText: { color: '#3730a3', fontSize: 16 },
  hint: { marginTop: 16, color: '#6b7280' },
});
