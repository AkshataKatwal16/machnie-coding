import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const STEPS = ['Personal', 'Address', 'Review'];

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', phone: '', street: '', city: '', zip: '' });
  // TODO: errors, submitting, submitted

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  // TODO: validate the current step before going next
  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up</Text>
      <Text style={styles.step}>Step {step + 1} of {STEPS.length}: {STEPS[step]}</Text>
      {/* TODO: progress indicator */}
      {/* TODO: render the fields for the current step, the review, and the success screen */}
      {step === 0 && (
        <TextInput style={styles.input} placeholder="Full name" value={form.name} onChangeText={(v) => update('name', v)} />
      )}
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={back}><Text style={styles.buttonText}>Back</Text></Pressable>
        <Pressable style={styles.button} onPress={next}><Text style={styles.buttonText}>Next</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700' },
  step: { color: '#6b7280', marginVertical: 8 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, backgroundColor: '#fff', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, backgroundColor: '#4f46e5', padding: 12, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});
