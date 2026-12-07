import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const RULES = [
  { id: 'len', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'case', label: 'Upper and lower case letters', test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: 'num', label: 'At least one number', test: (p) => /\d/.test(p) },
  { id: 'sym', label: 'At least one symbol', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

// Index = number of rules passed.
const LEVELS = [
  { label: 'Weak', color: '#ef4444' },
  { label: 'Weak', color: '#ef4444' },
  { label: 'Fair', color: '#f59e0b' },
  { label: 'Good', color: '#3b82f6' },
  { label: 'Strong', color: '#22c55e' },
];

function PasswordInput({ value, onChangeText, placeholder }) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="password"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <Pressable
        onPress={() => setVisible((v) => !v)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
        style={({ pressed }) => [styles.eye, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.eyeIcon}>{visible ? '🙈' : '👁️'}</Text>
      </Pressable>
    </View>
  );
}

function StrengthMeter({ password }) {
  const passed = RULES.filter((r) => r.test(password)).length;
  const level = LEVELS[passed];
  const empty = password.length === 0;

  return (
    <View style={styles.meter}>
      <View style={styles.barTrack}>
        <View
          style={[styles.barFill, { width: `${(passed / RULES.length) * 100}%`, backgroundColor: level.color }]}
        />
      </View>
      <Text style={[styles.meterLabel, { color: empty ? '#6b7280' : level.color }]}>
        {empty ? 'Enter a password' : `Strength: ${level.label}`}
      </Text>

      <View style={styles.rules}>
        {RULES.map((r) => {
          const ok = r.test(password);
          return (
            <Text key={r.id} style={[styles.rule, ok && styles.ruleOk]}>
              {ok ? '✓' : '○'}  {r.label}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose a password</Text>
      <Text style={styles.subtitle}>Tap the eye to check what you typed.</Text>
      <Text style={styles.label}>Password</Text>
      <PasswordInput value={password} onChangeText={setPassword} placeholder="Enter a password" />
      <StrengthMeter password={password} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  subtitle: { color: '#6b7280', marginTop: 4, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingRight: 6,
  },
  inputRowFocused: { borderColor: '#4f46e5' },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: '#111827' },
  eye: { padding: 8, borderRadius: 8 },
  eyeIcon: { fontSize: 18 },
  meter: { marginTop: 14 },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: '#e5e7eb', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  meterLabel: { marginTop: 6, fontSize: 13, fontWeight: '700' },
  rules: { marginTop: 16, gap: 6 },
  rule: { color: '#6b7280', fontSize: 14 },
  ruleOk: { color: '#16a34a' },
});
