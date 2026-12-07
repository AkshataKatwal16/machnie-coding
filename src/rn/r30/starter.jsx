import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const LENGTH = 6;
const CORRECT_CODE = '123456';

export default function App() {
  const [digits, setDigits] = useState(Array(LENGTH).fill(''));
  const refs = useRef([]);

  // TODO: handleChange(index, text) – digits only, auto-advance, paste fills all boxes
  // TODO: handleKeyPress – Backspace on an empty box moves to the previous one
  // TODO: auto-verify when complete (setTimeout), shake on error (Animated), success state
  // TODO: 30 s resend countdown; clear timers on unmount

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your number</Text>
      <Text style={styles.sub}>Enter the code we sent (hint: {CORRECT_CODE})</Text>
      <View style={styles.row}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(el) => (refs.current[i] = el)}
            style={styles.box}
            value={d}
            keyboardType="number-pad"
            onChangeText={(t) => setDigits((prev) => prev.map((x, j) => (j === i ? t : x)))}
          />
        ))}
      </View>
      <Pressable disabled>
        <Text style={styles.link}>Resend code in 30s</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 24, gap: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800' },
  sub: { color: '#6b7280' },
  row: { flexDirection: 'row', gap: 8 },
  box: { width: 46, height: 56, borderWidth: 1.5, borderColor: '#cbd5e1', borderRadius: 12, textAlign: 'center', fontSize: 22, backgroundColor: '#fff' },
  link: { color: '#4f46e5', fontWeight: '600' },
});
