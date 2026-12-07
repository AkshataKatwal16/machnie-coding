import { useState, useRef, useEffect } from 'react';

const COUNTRIES = ['India', 'United States', 'Germany', 'Japan', 'Brazil', 'Canada', 'Australia', 'France', 'Italy', 'Spain'];

function Dropdown({ options, placeholder, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click / Escape – only listen while open
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const select = (option) => {
    onChange(option);
    setOpen(false);
  };

  return (
    <div className="dropdown" ref={ref}>
      <button
        className="trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={value ? '' : 'placeholder'}>{value ?? placeholder}</span>
        <span className={`caret ${open ? 'up' : ''}`}>▾</span>
      </button>

      {open && (
        <ul className="menu" role="listbox">
          {options.map((option) => (
            <li
              key={option}
              role="option"
              aria-selected={option === value}
              className={option === value ? 'selected' : ''}
              onClick={() => select(option)}
            >
              {option} {option === value && '✓'}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function App() {
  // Controlled component: parent owns the selected value
  const [country, setCountry] = useState(null);

  return (
    <div>
      <h1>Dropdown</h1>
      <Dropdown options={COUNTRIES} placeholder="Select a country" value={country} onChange={setCountry} />
      <p>Selected: <b>{country ?? '—'}</b></p>
    </div>
  );
}
