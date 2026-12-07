import { useEffect, useRef, useState } from 'react';

const clamp = (n) => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);

function colorFor(v) {
  if (v < 30) return '#ef4444';
  if (v < 70) return '#f59e0b';
  return '#10b981';
}

// Reusable + accessible
function ProgressBar({ value, label = 'Progress' }) {
  const v = clamp(value);
  return (
    <div
      className="track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="fill" style={{ width: `${v}%`, background: colorFor(v) }} />
      <span className="pct">{Math.round(v)}%</span>
    </div>
  );
}

export default function App() {
  const [value, setValue] = useState(30);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  const change = (delta) => setValue((v) => clamp(v + delta));

  const simulate = () => {
    if (timerRef.current) return; // already running - don't start a second timer
    setValue(0);
    setLoading(true);
    timerRef.current = setInterval(() => {
      setValue((v) => Math.min(100, v + Math.random() * 12));
    }, 300);
  };

  // Stop the simulation once we reach 100
  useEffect(() => {
    if (loading && value >= 100) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      setLoading(false);
    }
  }, [value, loading]);

  useEffect(() => () => clearInterval(timerRef.current), []); // cleanup on unmount

  return (
    <div className="demo">
      <h2>Progress Bar</h2>
      <ProgressBar value={value} />

      <div className="controls">
        <button onClick={() => change(-10)} disabled={loading || value <= 0}>−10</button>
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(value)}
          disabled={loading}
          onChange={(e) => setValue(clamp(Number(e.target.value)))}
        />
        <button onClick={() => change(10)} disabled={loading || value >= 100}>+10</button>
      </div>

      <button onClick={simulate} disabled={loading}>{loading ? 'Loading…' : 'Simulate loading'}</button>
      {value >= 100 && !loading && <p className="done">✓ Complete</p>}
    </div>
  );
}
