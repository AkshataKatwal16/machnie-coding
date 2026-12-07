import { useEffect, useRef, useState } from 'react';

function OtpInput({ length = 6, onComplete, disabled }) {
  const [values, setValues] = useState(() => Array(length).fill(''));
  const inputsRef = useRef([]);

  useEffect(() => inputsRef.current[0]?.focus(), []);

  const focus = (i) => {
    const el = inputsRef.current[Math.max(0, Math.min(length - 1, i))];
    el?.focus();
    el?.select();
  };

  const update = (next) => {
    setValues(next);
    if (next.every((d) => d !== '')) onComplete?.(next.join(''));
  };

  const handleChange = (i, e) => {
    // Take the LAST typed digit so typing into a filled box replaces it
    const digit = e.target.value.replace(/\D/g, '').slice(-1);
    if (!digit) return; // ignore letters & symbols
    const next = [...values];
    next[i] = digit;
    update(next);
    if (i < length - 1) focus(i + 1);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...values];
      if (next[i]) {
        next[i] = ''; // clear the current box first
      } else if (i > 0) {
        next[i - 1] = ''; // empty box: clear the previous one and move back
        focus(i - 1);
      }
      setValues(next);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const handlePaste = (i, e) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length - i).split('');
    if (!digits.length) return;
    const next = [...values];
    digits.forEach((d, k) => (next[i + k] = d));
    update(next);
    focus(i + digits.length); // focus the box after the last pasted digit (or the last box)
  };

  return (
    <div className="otp" role="group" aria-label="One-time password">
      {values.map((v, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          value={v}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1}`}
          disabled={disabled}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [status, setStatus] = useState('idle'); // idle | verifying | success | error
  const [key, setKey] = useState(0); // remount to reset

  const verify = (code) => {
    console.log('OTP entered:', code);
    setStatus('verifying');
    setTimeout(() => setStatus(code === '123456' ? 'success' : 'error'), 700); // fake API
  };

  return (
    <div className="wrap">
      <h2>Enter OTP</h2>
      <p className="muted">Hint: the correct code is 123456 (try pasting it)</p>
      <OtpInput key={key} length={6} onComplete={verify} disabled={status === 'verifying' || status === 'success'} />
      {status === 'verifying' && <p>Verifying…</p>}
      {status === 'success' && <p className="ok">✓ Verified!</p>}
      {status === 'error' && <p className="bad">✗ Invalid code</p>}
      <button className="ghost" onClick={() => { setKey((k) => k + 1); setStatus('idle'); }}>Reset</button>
    </div>
  );
}
