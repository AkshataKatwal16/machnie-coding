import { useState } from 'react';

export default function App() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitted password length:', password.length);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h1>Login</h1>
      <label htmlFor="pwd">Password</label>
      <div className="field">
        <input
          id="pwd"
          type={visible ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          autoComplete="current-password"
        />
        <button
          type="button" /* must not submit the form */
          className="toggle"
          onClick={() => setVisible((v) => !v)}
          disabled={!password}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? '🙈 Hide' : '👁 Show'}
        </button>
      </div>
      <button type="submit" className="submit">Sign in</button>
    </form>
  );
}
