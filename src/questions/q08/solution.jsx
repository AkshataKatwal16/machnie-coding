import { useState } from 'react';

const MAX = 200;
const WARN_AT = 20;

export default function App() {
  const [text, setText] = useState('');

  // Slicing here also handles pasting text longer than the limit
  const handleChange = (e) => setText(e.target.value.slice(0, MAX));

  const chars = text.length;
  const remaining = MAX - chars;
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  const status = remaining === 0 ? 'limit' : remaining <= WARN_AT ? 'warn' : '';

  return (
    <div className="composer">
      <h1>Character Counter</h1>
      <textarea
        value={text}
        onChange={handleChange}
        rows={6}
        placeholder="What's happening?"
        aria-describedby="counter"
      />
      <div className="meta">
        <span>{words} word{words === 1 ? '' : 's'}</span>
        <span id="counter" className={`counter ${status}`} aria-live="polite">
          {chars} / {MAX}
        </span>
      </div>
      <div className="bar"><div className={`fill ${status}`} style={{ width: `${(chars / MAX) * 100}%` }} /></div>
      <button onClick={() => setText('')} disabled={!text}>Clear</button>
    </div>
  );
}
