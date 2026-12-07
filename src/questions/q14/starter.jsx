import { useState } from 'react';

const INITIAL = { name: '', email: '', gender: '', country: '', bio: '', terms: false };

export default function App() {
  // TODO: form state, one generic handleChange, handleSubmit, submitted data state

  return (
    <form className="form">
      <h1>Register</h1>
      {/* TODO: controlled inputs */}
      <button type="submit">Submit</button>
    </form>
  );
}
