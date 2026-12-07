import { useState } from 'react';

const INITIAL = { name: '', email: '', gender: '', country: '', bio: '', terms: false };
const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Germany'];

export default function App() {
  const [form, setForm] = useState(INITIAL);
  const [submitted, setSubmitted] = useState(null);

  // One handler for every field, keyed by the input's `name`
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    setSubmitted(clean);
    console.log('Submitted', clean);
  };

  const handleReset = () => {
    setForm(INITIAL);
    setSubmitted(null);
  };

  const canSubmit = form.name.trim() && form.email.trim() && form.terms;

  return (
    <div className="wrap">
      <form className="form" onSubmit={handleSubmit}>
        <h1>Register</h1>

        <label>Name<input name="name" value={form.name} onChange={handleChange} /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={handleChange} /></label>

        <fieldset>
          <legend>Gender</legend>
          {['female', 'male', 'other'].map((g) => (
            <label key={g} className="inline">
              <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={handleChange} /> {g}
            </label>
          ))}
        </fieldset>

        <label>
          Country
          <select name="country" value={form.country} onChange={handleChange}>
            <option value="">Select…</option>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>Bio<textarea name="bio" rows={3} value={form.bio} onChange={handleChange} /></label>

        <label className="inline">
          <input type="checkbox" name="terms" checked={form.terms} onChange={handleChange} /> I accept the terms
        </label>

        <div className="actions">
          <button type="button" className="secondary" onClick={handleReset}>Reset</button>
          <button type="submit" disabled={!canSubmit}>Submit</button>
        </div>
      </form>

      {submitted && (
        <pre className="output">{JSON.stringify(submitted, null, 2)}</pre>
      )}
    </div>
  );
}
