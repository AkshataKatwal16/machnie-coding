import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { name: '', email: '', password: '', confirm: '' };

// Pure function: easy to unit test, and the single source of truth for validity.
function validate(values, mode) {
  const errors = {};
  const email = values.email.trim();
  if (mode === 'signup' && !values.name.trim()) errors.name = 'Name is required';
  if (!email) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';

  if (!values.password) errors.password = 'Password is required';
  else if (mode === 'signup') {
    if (values.password.length < 8) errors.password = 'At least 8 characters';
    else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password))
      errors.password = 'Include at least one letter and one number';
  }

  if (mode === 'signup' && values.confirm !== values.password) errors.confirm = 'Passwords do not match';
  return errors;
}

function Field({ label, error, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor="#9ca3af"
        {...inputProps}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

export default function App() {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef(null);

  // Never set state after unmount.
  useEffect(() => () => clearTimeout(timer.current), []);

  const errors = validate(values, mode);
  const isValid = Object.keys(errors).length === 0;
  const isSignup = mode === 'signup';

  const showError = (field) => (touched[field] ? errors[field] : undefined);
  const setField = (field) => (text) => setValues((v) => ({ ...v, [field]: text }));
  const touch = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const switchMode = (next) => {
    if (next === mode || loading) return;
    setMode(next);
    setTouched({});
    setMessage('');
    setValues((v) => ({ ...v, password: '', confirm: '' }));
  };

  const submit = () => {
    // Reached via the keyboard "done" key too: reveal every error at once.
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (!isValid || loading) return; // guards against double submit
    setLoading(true);
    setMessage('');
    timer.current = setTimeout(() => {
      setLoading(false);
      const name = isSignup ? values.name.trim() : values.email.trim().split('@')[0];
      setMessage(isSignup ? `Account created. Welcome, ${name}!` : `Logged in. Welcome back, ${name}!`);
    }, 1200);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{isSignup ? 'Create account' : 'Welcome back'}</Text>
      <Text style={styles.subtitle}>{isSignup ? 'Sign up to get started' : 'Log in to continue'}</Text>

      <View style={styles.segment}>
        {['login', 'signup'].map((m) => (
          <Pressable
            key={m}
            onPress={() => switchMode(m)}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === m }}
            style={[styles.segmentBtn, mode === m && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
              {m === 'login' ? 'Login' : 'Sign up'}
            </Text>
          </Pressable>
        ))}
      </View>

      {isSignup && (
        <Field
          label="Name"
          placeholder="Jane Doe"
          value={values.name}
          onChangeText={setField('name')}
          onBlur={touch('name')}
          autoCapitalize="words"
          error={showError('name')}
        />
      )}
      <Field
        label="Email"
        placeholder="you@example.com"
        value={values.email}
        onChangeText={setField('email')}
        onBlur={touch('email')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={showError('email')}
      />
      <Field
        label="Password"
        placeholder={isSignup ? '8+ chars, a letter and a number' : 'Your password'}
        value={values.password}
        onChangeText={setField('password')}
        onBlur={touch('password')}
        secureTextEntry
        autoCapitalize="none"
        onSubmitEditing={isSignup ? undefined : submit}
        error={showError('password')}
      />
      {isSignup && (
        <Field
          label="Confirm password"
          placeholder="Repeat password"
          value={values.confirm}
          onChangeText={setField('confirm')}
          onBlur={touch('confirm')}
          secureTextEntry
          autoCapitalize="none"
          onSubmitEditing={submit}
          error={showError('confirm')}
        />
      )}

      <Pressable
        onPress={submit}
        disabled={!isValid || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: !isValid || loading, busy: loading }}
        style={({ pressed }) => [styles.submit, pressed && styles.pressed, (!isValid || loading) && styles.disabled]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Log in'}</Text>
        )}
      </Pressable>

      {!!message && <Text style={styles.success}>{message}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  container: { paddingTop: 48, paddingHorizontal: 20, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827' },
  subtitle: { color: '#6b7280', marginTop: 4, marginBottom: 20 },
  segment: { flexDirection: 'row', backgroundColor: '#e5e7eb', borderRadius: 12, padding: 4, marginBottom: 20 },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segmentActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  segmentText: { color: '#6b7280', fontWeight: '600' },
  segmentTextActive: { color: '#4f46e5' },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#fff',
    fontSize: 15,
    color: '#111827',
  },
  inputError: { borderColor: '#ef4444', backgroundColor: '#fef2f2' },
  error: { color: '#dc2626', fontSize: 12, marginTop: 4 },
  submit: { marginTop: 8, backgroundColor: '#4f46e5', borderRadius: 12, paddingVertical: 14, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
  success: { marginTop: 16, padding: 12, borderRadius: 10, backgroundColor: '#dcfce7', color: '#166534', fontWeight: '600', textAlign: 'center' },
});
