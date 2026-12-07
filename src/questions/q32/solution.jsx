import { useState } from 'react';

const INITIAL = { name: '', email: '', phone: '', password: '', confirm: '', terms: false };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Name is required';
  else if (v.name.trim().length < 2) e.name = 'Name is too short';
  if (!v.email) e.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email';
  if (!/^\d{10}$/.test(v.phone)) e.phone = 'Phone must be exactly 10 digits';
  if (v.password.length < 8) e.password = 'Password must be at least 8 characters';
  if (!v.confirm) e.confirm = 'Please confirm your password';
  else if (v.confirm !== v.password) e.confirm = 'Passwords do not match';
  if (!v.terms) e.terms = 'You must accept the terms';
  return e;
}

const FIELDS = [
  { name: 'name', label: 'Full name' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', inputMode: 'numeric' },
  { name: 'password', label: 'Password', type: 'password' },
  { name: 'confirm', label: 'Confirm password', type: 'password' },
];

export default function App() {
  const [values, setValues] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);

  // Errors are derived on every render -> confirm re-validates when the password changes
  const errors = validate(values);
  const showError = (name) => (touched[name] || submitted) && errors[name];

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
    setSuccess(false);
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const invalid = Object.keys(errors);
    if (invalid.length) {
      // Focus the first invalid field in DOM order
      const order = [...FIELDS.map((f) => f.name), 'terms'];
      const first = order.find((n) => invalid.includes(n));
      e.target.elements[first]?.focus();
      return;
    }
    console.log('Form submitted:', values);
    setSuccess(true);
    setValues(INITIAL);
    setTouched({});
    setSubmitted(false);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <h2>Register</h2>
      {FIELDS.map(({ name, label, ...rest }) => (
        <div key={name} className="field">
          <label htmlFor={name}>{label}</label>
          <input
            id={name}
            name={name}
            value={values[name]}
            onChange={handleChange}
            onBlur={handleBlur}
            className={showError(name) ? 'invalid' : ''}
            aria-invalid={!!showError(name)}
            {...rest}
          />
          {showError(name) && <span className="error">{errors[name]}</span>}
        </div>
      ))}

      <label className="check">
        <input type="checkbox" name="terms" checked={values.terms} onChange={handleChange} onBlur={handleBlur} />
        I accept the terms & conditions
      </label>
      {showError('terms') && <span className="error">{errors.terms}</span>}

      <button type="submit">Register</button>
      {success && <p className="success">✓ Registered successfully!</p>}
    </form>
  );
}
