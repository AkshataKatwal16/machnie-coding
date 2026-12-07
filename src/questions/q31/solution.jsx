import { useState } from 'react';

const RULES = [
  { label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
  { label: 'A lowercase letter', test: (pw) => /[a-z]/.test(pw) },
  { label: 'An uppercase letter', test: (pw) => /[A-Z]/.test(pw) },
  { label: 'A number', test: (pw) => /\d/.test(pw) },
  { label: 'A special character (!@#…)', test: (pw) => /[^A-Za-z0-9\s]/.test(pw) },
];

const LEVELS = [
  { label: 'Weak', color: '#ef4444' },   // 0-2 rules
  { label: 'Fair', color: '#f59e0b' },   // 3
  { label: 'Good', color: '#3b82f6' },   // 4
  { label: 'Strong', color: '#10b981' }, // 5
];

function getStrength(score) {
  if (score <= 2) return LEVELS[0];
  return LEVELS[score - 2];
}

export default function App() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Everything below is derived from the password - no extra state
  const results = RULES.map((r) => ({ ...r, passed: r.test(password) }));
  const score = results.filter((r) => r.passed).length;
  const strength = password ? getStrength(score) : null;
  const isStrong = score === RULES.length;
  const matches = confirm.length > 0 && confirm === password;
  const canSubmit = isStrong && matches;

  return (
    <form className="pw" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
      <h2>Create password</h2>

      <div className="input-row">
        <input
          type={show ? 'text' : 'password'}
          value={password}
          onChange={(e) => { setPassword(e.target.value); setSubmitted(false); }}
          placeholder="Password"
        />
        <button type="button" className="ghost" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'}</button>
      </div>

      <div className="meter">
        <div style={{ width: `${(score / RULES.length) * 100}%`, background: strength?.color }} />
      </div>
      <p className="strength" style={{ color: strength?.color }}>{strength ? strength.label : ' '}</p>

      <ul className="rules">
        {results.map((r) => (
          <li key={r.label} className={r.passed ? 'ok' : ''}>{r.passed ? '✓' : '○'} {r.label}</li>
        ))}
      </ul>

      <input
        type={show ? 'text' : 'password'}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        placeholder="Confirm password"
      />
      {confirm && <p className={matches ? 'ok' : 'bad'}>{matches ? '✓ Passwords match' : '✗ Passwords do not match'}</p>}

      <button type="submit" disabled={!canSubmit}>Create account</button>
      {submitted && <p className="ok">Password accepted 🎉</p>}
    </form>
  );
}
