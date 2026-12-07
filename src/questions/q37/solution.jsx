import { useState, useEffect, useRef } from 'react';

/** Returns `value` once it has stopped changing for `delay` ms. */
function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    // Each new keystroke (or delay change) cancels the previous timer
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export default function App() {
  const [text, setText] = useState('');
  const [delay, setDelay] = useState(500);
  const debounced = useDebounce(text, delay);

  const [keystrokes, setKeystrokes] = useState(0);
  const [searches, setSearches] = useState([]);
  const isFirst = useRef(true);

  // The "API call" fires only when the debounced value changes
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    if (!debounced.trim()) return;
    console.log('search →', debounced);
    setSearches((s) => [debounced, ...s]);
  }, [debounced]);

  return (
    <div className="app">
      <h1>useDebounce demo</h1>

      <label className="field">
        Delay: <strong>{delay}ms</strong>
        <input
          type="range" min="100" max="2000" step="100"
          value={delay}
          onChange={(e) => setDelay(Number(e.target.value))}
        />
      </label>

      <input
        className="search"
        value={text}
        onChange={(e) => { setText(e.target.value); setKeystrokes((k) => k + 1); }}
        placeholder="Type fast…"
      />

      <div className="stats">
        <div><span>Live value</span><code>{text || '—'}</code></div>
        <div><span>Debounced</span><code>{debounced || '—'}</code></div>
        <div><span>Without debounce</span><b>{keystrokes} calls</b></div>
        <div><span>With debounce</span><b className="good">{searches.length} calls</b></div>
      </div>

      {searches.length > 0 && (
        <>
          <h3>Search log</h3>
          <ul className="log">{searches.slice(0, 8).map((s, i) => <li key={i}>{s}</li>)}</ul>
        </>
      )}
    </div>
  );
}
