import { useState } from 'react';

const LABELS = ['', 'Terrible', 'Bad', 'Okay', 'Good', 'Excellent'];

function StarRating({ max = 5, value = 0, onChange, readOnly = false }) {
  const [hover, setHover] = useState(0);
  const display = hover || value; // preview while hovering

  const select = (n) => {
    if (readOnly) return;
    onChange?.(n === value ? 0 : n); // clicking the same star clears it
  };

  const onKeyDown = (e) => {
    if (readOnly) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange?.(Math.min(max, value + 1));
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange?.(Math.max(0, value - 1));
  };

  return (
    <div
      className={`stars ${readOnly ? 'readonly' : ''}`}
      onMouseLeave={() => setHover(0)}
      onKeyDown={onKeyDown}
      role="radiogroup"
      aria-label="Rating"
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={`star ${n <= display ? 'filled' : ''}`}
          onMouseEnter={() => !readOnly && setHover(n)}
          onClick={() => select(n)}
          disabled={readOnly}
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [food, setFood] = useState(0);
  const [service, setService] = useState(3);

  return (
    <div className="wrap">
      <h1>Star Rating</h1>

      <div className="row">
        <span>Food</span>
        <StarRating value={food} onChange={setFood} />
        <span className="label">{food ? `${food} / 5 – ${LABELS[food]}` : 'Not rated'}</span>
      </div>

      <div className="row">
        <span>Service</span>
        <StarRating value={service} onChange={setService} />
        <span className="label">{service ? `${service} / 5 – ${LABELS[service]}` : 'Not rated'}</span>
      </div>

      <div className="row">
        <span>Average (read-only)</span>
        <StarRating value={4} readOnly />
      </div>
    </div>
  );
}
