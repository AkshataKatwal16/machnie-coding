import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const STEPS = ['Personal', 'Address', 'Review'];
const INITIAL = { name: '', email: '', phone: '', street: '', city: '', zip: '' };

// Field config per step keeps the render code generic.
const FIELDS = [
  [
    { key: 'name', label: 'Full name', placeholder: 'Jane Doe', autoCapitalize: 'words' },
    { key: 'email', label: 'Email', placeholder: 'jane@example.com', keyboardType: 'email-address', autoCapitalize: 'none' },
    { key: 'phone', label: 'Phone', placeholder: '10 digits', keyboardType: 'phone-pad' },
  ],
  [
    { key: 'street', label: 'Street address', placeholder: '221B Baker Street' },
    { key: 'city', label: 'City', placeholder: 'London', autoCapitalize: 'words' },
    { key: 'zip', label: 'ZIP / PIN code', placeholder: '560001', keyboardType: 'number-pad' },
  ],
];

// One validator per step: returns { field: message } for the invalid fields only.
const VALIDATORS = [
  (f) => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email';
    if (!/^\+?\d{10,13}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a 10–13 digit phone number';
    return e;
  },
  (f) => {
    const e = {};
    if (!f.street.trim()) e.street = 'Street is required';
    if (!f.city.trim()) e.city = 'City is required';
    if (!/^\d{5,6}$/.test(f.zip.trim())) e.zip = 'ZIP must be 5–6 digits';
    return e;
  },
  () => ({}),
];

function Progress({ step }) {
  return (
    <View style={styles.progress}>
      {STEPS.map((label, i) => (
        <View key={label} style={styles.progressItem}>
          <View style={[styles.dot, i <= step && styles.dotActive]}>
            <Text style={[styles.dotText, i <= step && styles.dotTextActive]}>{i < step ? '✓' : i + 1}</Text>
          </View>
          <Text style={[styles.dotLabel, i === step && styles.dotLabelActive]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function ReviewSection({ title, rows, onEdit }) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewTitle}>{title}</Text>
        <Pressable onPress={onEdit} hitSlop={8}>
          <Text style={styles.link}>Edit</Text>
        </Pressable>
      </View>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>{label}</Text>
          <Text style={styles.reviewValue}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []); // cancel the fake request on unmount

  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    // Clear that field's error as soon as the user edits it.
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const next = () => {
    const stepErrors = VALIDATORS[step](form);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length === 0) setStep((s) => s + 1);
  };

  const back = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = () => {
    if (timer.current) return; // ref check is synchronous: a double tap can't submit twice
    setSubmitting(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      console.log('Submitted', form);
      setSubmitting(false);
      setDone(true);
    }, 1500);
  };

  const reset = () => {
    setForm(INITIAL);
    setErrors({});
    setStep(0);
    setDone(false);
  };

  if (done) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.successIcon}>🎉</Text>
        <Text style={styles.title}>You're all set!</Text>
        <Text style={styles.muted}>Welcome aboard, {form.name.trim().split(' ')[0]}.</Text>
        <Pressable style={[styles.button, styles.primary, { marginTop: 16, flex: 0, paddingHorizontal: 32 }]} onPress={reset}>
          <Text style={styles.buttonText}>Start over</Text>
        </Pressable>
      </View>
    );
  }

  const isReview = step === STEPS.length - 1;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.title}>Sign up</Text>
      <Text style={styles.muted}>Step {step + 1} of {STEPS.length}</Text>
      <Progress step={step} />

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {!isReview &&
          FIELDS[step].map(({ key, label, ...inputProps }) => (
            <View key={key} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                {...inputProps}
                value={form[key]}
                onChangeText={(v) => update(key, v)}
                style={[styles.input, errors[key] && styles.inputError]}
                placeholderTextColor="#9ca3af"
                onSubmitEditing={next}
              />
              {errors[key] ? <Text style={styles.error}>{errors[key]}</Text> : null}
            </View>
          ))}

        {isReview && (
          <>
            <ReviewSection
              title="Personal"
              onEdit={() => setStep(0)}
              rows={[['Name', form.name.trim()], ['Email', form.email.trim()], ['Phone', form.phone.trim()]]}
            />
            <ReviewSection
              title="Address"
              onEdit={() => setStep(1)}
              rows={[['Street', form.street.trim()], ['City', form.city.trim()], ['ZIP', form.zip.trim()]]}
            />
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.button, styles.secondary, (step === 0 || submitting) && styles.disabled]}
          onPress={back}
          disabled={step === 0 || submitting}
        >
          <Text style={[styles.buttonText, styles.secondaryText]}>Back</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.primary, submitting && styles.disabled]}
          onPress={isReview ? submit : next}
          disabled={submitting}
        >
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{isReview ? 'Submit' : 'Next'}</Text>}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  muted: { color: '#6b7280', marginTop: 2 },
  progress: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 },
  progressItem: { alignItems: 'center', flex: 1, gap: 4 },
  dot: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center' },
  dotActive: { backgroundColor: '#4f46e5' },
  dotText: { color: '#6b7280', fontWeight: '700' },
  dotTextActive: { color: '#fff' },
  dotLabel: { fontSize: 12, color: '#9ca3af' },
  dotLabelActive: { color: '#4f46e5', fontWeight: '700' },
  body: { paddingBottom: 16 },
  field: { marginBottom: 14 },
  label: { fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, backgroundColor: '#fff', fontSize: 16 },
  inputError: { borderColor: '#ef4444' },
  error: { color: '#dc2626', fontSize: 12, marginTop: 4 },
  reviewCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  reviewTitle: { fontWeight: '700', fontSize: 16, color: '#111827' },
  link: { color: '#4f46e5', fontWeight: '600' },
  reviewRow: { flexDirection: 'row', paddingVertical: 4 },
  reviewLabel: { width: 70, color: '#6b7280' },
  reviewValue: { flex: 1, color: '#111827' },
  footer: { flexDirection: 'row', gap: 12, paddingVertical: 16 },
  button: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: '#4f46e5' },
  secondary: { backgroundColor: '#e0e7ff' },
  secondaryText: { color: '#3730a3' },
  disabled: { opacity: 0.45 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  successIcon: { fontSize: 64 },
});
