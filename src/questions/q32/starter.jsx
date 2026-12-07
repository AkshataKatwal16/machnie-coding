import { useState } from 'react';

const INITIAL = { name: '', email: '', phone: '', password: '', confirm: '', terms: false };

// TODO: return an object like { email: 'Invalid email' } for every invalid field
function validate(values) {
  const errors = {};
  return errors;
}

export default function App() {
  const [values, setValues] = useState(INITIAL);
  // TODO: touched state, submitted flag

  const handleChange = (e) => {
    // TODO: handle text inputs and the checkbox
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>Register</h2>
      {/* TODO: fields with error messages */}
      <button type="submit">Register</button>
    </form>
  );
}
