import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

// TODO: write validate(values, mode) that returns { field: 'message' } for each invalid field

export default function App() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  // TODO: touched state, loading state, success message

  const setField = (field) => (text) => setValues((v) => ({ ...v, [field]: text }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{mode === 'login' ? 'Welcome back' : 'Create account'}</Text>

      {/* TODO: Login / Signup toggle */}

      <TextInput style={styles.input} placeholder="Email" value={values.email} onChangeText={setField('email')} />
      <TextInput style={styles.input} placeholder="Password" value={values.password} onChangeText={setField('password')} />
      {/* TODO: Name + Confirm password in signup mode, keyboard props, field-level errors */}

      {/* TODO: submit button: disabled when invalid/loading, shows ActivityIndicator, simulates a request with setTimeout */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, marginBottom: 12, backgroundColor: '#fff' },
});
