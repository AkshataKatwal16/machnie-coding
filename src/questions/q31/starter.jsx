import { useState } from 'react';

// TODO: define rules, e.g. { label: 'At least 8 characters', test: (pw) => pw.length >= 8 }
const RULES = [];

export default function App() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  // TODO: compute the score + strength label/color

  return (
    <div>
      <h2>Create password</h2>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {/* TODO: strength bar, rules checklist, confirm field, submit */}
    </div>
  );
}
