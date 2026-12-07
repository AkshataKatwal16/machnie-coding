import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const LENGTH = 6;
const CORRECT_CODE = '123456';
const RESEND_SECONDS = 30;
const empty = () => Array(LENGTH).fill('');

export default function App() {
  const [digits, setDigits] = useState(empty);
  const [focused, setFocused] = useState(0);
  const [status, setStatus] = useState('idle'); // 'idle' | 'verifying' | 'error' | 'success'
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [notice, setNotice] = useState('');

  const refs = useRef([]);
  const verifyTimer = useRef(null);
  const shake = useRef(new Animated.Value(0)).current;

  const focusBox = (i) => refs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();

  // Clear the pending verification if the screen unmounts.
  useEffect(() => () => clearTimeout(verifyTimer.current), []);

  // Resend countdown: one timeout per tick, cleaned up automatically.
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const runShake = useCallback(() => {
    shake.setValue(0);
    Animated.sequence(
      [12, -12, 8, -8, 4, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 50, useNativeDriver: false }))
    ).start();
  }, [shake]);

  const verify = useCallback(
    (code) => {
      setStatus('verifying');
      // Simulated server round-trip.
      verifyTimer.current = setTimeout(() => {
        if (code === CORRECT_CODE) {
          setStatus('success');
          return;
        }
        setStatus('error');
        runShake();
        setDigits(empty());
        focusBox(0);
      }, 900);
    },
    [runShake]
  );

  // Auto-submit once every box is filled (only from idle/error → no double submit).
  useEffect(() => {
    const code = digits.join('');
    if (code.length === LENGTH && (status === 'idle' || status === 'error')) verify(code);
  }, [digits, status, verify]);

  const handleChange = (index, text) => {
    const clean = text.replace(/\D/g, ''); // digits only (also strips pasted junk)
    if (status === 'error') setStatus('idle');

    if (clean.length > 1) {
      // Typed over an existing digit → the box holds "old+new": keep the newest digit.
      if (clean.length === 2 && digits[index]) return handleChange(index, clean.replace(digits[index], '') || clean[1]);
      // Paste: a full code fills from the first box, otherwise fill from this box onwards.
      const start = clean.length >= LENGTH ? 0 : index;
      const next = [...digits];
      clean.slice(0, LENGTH - start).split('').forEach((d, k) => { next[start + k] = d; });
      setDigits(next);
      focusBox(Math.min(start + clean.length, LENGTH - 1));
      return;
    }

    setDigits((prev) => prev.map((d, j) => (j === index ? clean : d)));
    if (clean && index < LENGTH - 1) focusBox(index + 1);
  };

  const handleKeyPress = (index, e) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      setDigits((prev) => prev.map((d, j) => (j === index - 1 ? '' : d)));
      focusBox(index - 1);
    }
  };

  const resend = () => {
    setSecondsLeft(RESEND_SECONDS);
    setDigits(empty());
    setStatus('idle');
    setNotice('A new code has been sent.');
    focusBox(0);
  };

  const startOver = () => {
    setStatus('idle');
    setDigits(empty());
    setNotice('');
    setSecondsLeft(RESEND_SECONDS);
  };

  if (status === 'success') {
    return (
      <View style={[styles.container, styles.center]}>
        <View style={styles.successBadge}><Text style={styles.successIcon}>✓</Text></View>
        <Text style={styles.title}>Verified!</Text>
        <Text style={styles.sub}>Your phone number has been confirmed.</Text>
        <Pressable style={styles.button} onPress={startOver}><Text style={styles.buttonText}>Start over</Text></Pressable>
      </View>
    );
  }

  const busy = status === 'verifying';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your number</Text>
      <Text style={styles.sub}>Enter the 6-digit code sent to +91 98•••••210</Text>
      <View style={styles.hint}><Text style={styles.hintText}>Demo code: {CORRECT_CODE}</Text></View>

      <Animated.View style={[styles.row, { transform: [{ translateX: shake }] }]}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            onChangeText={(t) => handleChange(i, t)}
            onKeyPress={(e) => handleKeyPress(i, e)}
            onFocus={() => setFocused(i)}
            autoFocus={i === 0}
            editable={!busy}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete={i === 0 ? 'sms-otp' : 'off'}
            selectTextOnFocus
            maxLength={LENGTH} // >1 so a pasted code isn't truncated
            accessibilityLabel={`Digit ${i + 1}`}
            style={[styles.box, focused === i && styles.boxFocused, !!d && styles.boxFilled, status === 'error' && styles.boxError]}
          />
        ))}
      </Animated.View>

      <View style={styles.statusLine}>
        {busy && <ActivityIndicator color="#4f46e5" />}
        {busy && <Text style={styles.sub}>Verifying…</Text>}
        {status === 'error' && <Text style={styles.error}>That code is incorrect. Try again.</Text>}
        {status === 'idle' && !!notice && <Text style={styles.success}>{notice}</Text>}
      </View>

      <View style={styles.resendRow}>
        <Text style={styles.sub}>Didn't get it? </Text>
        {secondsLeft > 0 ? (
          <Text style={styles.muted}>Resend in 0:{String(secondsLeft).padStart(2, '0')}</Text>
        ) : (
          <Pressable onPress={resend} disabled={busy} hitSlop={8}><Text style={styles.link}>Resend code</Text></Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 24, gap: 14, backgroundColor: '#f8fafc' },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  sub: { color: '#64748b', fontSize: 15 },
  muted: { color: '#94a3b8', fontSize: 15, fontVariant: ['tabular-nums'] },
  hint: { alignSelf: 'flex-start', backgroundColor: '#eef2ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  hintText: { color: '#3730a3', fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  box: { width: 46, height: 58, borderWidth: 1.5, borderColor: '#cbd5e1', borderRadius: 12, textAlign: 'center', fontSize: 24, fontWeight: '700', color: '#0f172a', backgroundColor: '#fff' },
  boxFocused: { borderColor: '#4f46e5', borderWidth: 2 },
  boxFilled: { backgroundColor: '#eef2ff' },
  boxError: { borderColor: '#ef4444' },
  statusLine: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  error: { color: '#dc2626', fontWeight: '600' },
  success: { color: '#15803d' },
  resendRow: { flexDirection: 'row', alignItems: 'center' },
  link: { color: '#4f46e5', fontWeight: '700', fontSize: 15 },
  successBadge: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#dcfce7', alignItems: 'center', justifyContent: 'center' },
  successIcon: { fontSize: 40, color: '#16a34a', fontWeight: '800' },
  button: { marginTop: 8, backgroundColor: '#4f46e5', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
