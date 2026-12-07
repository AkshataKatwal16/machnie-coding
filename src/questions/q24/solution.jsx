import { useState } from 'react';

const STEPS = ['Account', 'Profile', 'Review'];
const INITIAL = { email: '', password: '', name: '', age: '', country: '' };

function validate(step, d) {
  const e = {};
  if (step === 0) {
    if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'Enter a valid email';
    if (d.password.length < 6) e.password = 'At least 6 characters';
  }
  if (step === 1) {
    if (!d.name.trim()) e.name = 'Name is required';
    const age = Number(d.age);
    if (!Number.isInteger(age) || age <= 0 || age > 120) e.age = 'Enter a valid age';
    if (!d.country) e.country = 'Pick a country';
  }
  return e;
}

function Field({ label, error, ...props }) {
  return (
    <label className="field">
      {label}
      {props.children ? <select {...props} /> : <input {...props} />}
      {error && <span className="err">{error}</span>}
    </label>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const update = (e) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));
  const bind = (name) => ({ name, value: data[name], onChange: update, error: errors[name] });

  const next = () => {
    const e = validate(step, data);
    setErrors(e);
    if (Object.keys(e).length === 0) setStep((s) => s + 1);
  };
  const back = () => { setErrors({}); setStep((s) => s - 1); };

  const submit = async () => {
    if (submitting) return; // guard against double submit
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800)); // fake API call
    console.log('Submitted payload:', data);
    setSubmitting(false);
    setDone(true);
  };

  if (done) {
    return (
      <div className="wizard success">
        <h2>🎉 Welcome, {data.name}!</h2>
        <button onClick={() => { setData(INITIAL); setStep(0); setDone(false); }}>Start over</button>
      </div>
    );
  }

  return (
    <div className="wizard">
      <ol className="progress">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'current' : i < step ? 'complete' : ''}>
            <span>{i < step ? '✓' : i + 1}</span> {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <>
          <Field label="Email" type="email" {...bind('email')} />
          <Field label="Password" type="password" {...bind('password')} />
        </>
      )}
      {step === 1 && (
        <>
          <Field label="Full name" {...bind('name')} />
          <Field label="Age" type="number" {...bind('age')} />
          <Field label="Country" {...bind('country')}>
            <option value="">Select…</option>
            <option>India</option>
            <option>USA</option>
            <option>Germany</option>
          </Field>
        </>
      )}
      {step === 2 && (
        <dl className="review">
          {[['Email', 'email', 0], ['Name', 'name', 1], ['Age', 'age', 1], ['Country', 'country', 1]].map(([label, key, s]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{data[key]} <button className="link" onClick={() => setStep(s)}>Edit</button></dd>
            </div>
          ))}
        </dl>
      )}

      <div className="actions">
        <button className="ghost" onClick={back} disabled={step === 0}>Back</button>
        {step < STEPS.length - 1 ? (
          <button onClick={next}>Next</button>
        ) : (
          <button onClick={submit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit'}</button>
        )}
      </div>
    </div>
  );
}
