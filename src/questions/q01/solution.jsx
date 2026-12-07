import { useState } from 'react';

const MIN = 0;
const MAX = 100;

export default function App() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState('1');

  // Fall back to 1 for empty / invalid / non-positive step values
  const stepValue = Math.max(1, Number(step) || 1);

  const clamp = (n) => Math.min(MAX, Math.max(MIN, n));

  // Functional updates so rapid clicks never use a stale value
  const increment = () => setCount((c) => clamp(c + stepValue));
  const decrement = () => setCount((c) => clamp(c - stepValue));
  const reset = () => setCount(0);

  return (
    <div className="counter">
      <h1>Counter</h1>
      <p className="count" aria-live="polite">{count}</p>

      <div className="controls">
        <button onClick={decrement} disabled={count <= MIN} aria-label="Decrement">−</button>
        <button onClick={reset} className="secondary">Reset</button>
        <button onClick={increment} disabled={count >= MAX} aria-label="Increment">+</button>
      </div>

      <label className="step">
        Step
        <input type="number" min="1" value={step} onChange={(e) => setStep(e.target.value)} />
      </label>
      <small>Range: {MIN} – {MAX}</small>
    </div>
  );
}
