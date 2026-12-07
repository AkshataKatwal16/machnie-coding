import { useState } from 'react';

const STEPS = ['Account', 'Profile', 'Review'];

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ email: '', password: '', name: '', age: '', country: '' });
  // TODO: errors state + validation per step

  return (
    <div className="wizard">
      <h2>Sign up — {STEPS[step]}</h2>
      {/* TODO: progress indicator */}
      {/* TODO: render the fields for the current step */}
      {/* TODO: Back / Next / Submit buttons */}
    </div>
  );
}
