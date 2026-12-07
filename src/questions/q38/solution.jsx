import { useState, useEffect, useCallback } from 'react';

function resolve(initialValue) {
  return typeof initialValue === 'function' ? initialValue() : initialValue;
}

function readStorage(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? resolve(initialValue) : JSON.parse(raw);
  } catch (err) {
    console.warn(`useLocalStorage: could not read "${key}"`, err);
    return resolve(initialValue); // corrupted JSON or storage unavailable
  }
}

/** useState with localStorage persistence. Returns [value, setValue, remove]. */
function useLocalStorage(key, initialValue) {
  // Lazy initialiser: only touch storage on the first render
  const [value, setValue] = useState(() => readStorage(key, initialValue));

  // Re-read when the key changes
  useEffect(() => {
    setValue(readStorage(key, initialValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Persist on every change
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`useLocalStorage: could not write "${key}"`, err);
    }
  }, [key, value]);

  // Bonus: keep other tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== key) return;
      try {
        setValue(e.newValue === null ? resolve(initialValue) : JSON.parse(e.newValue));
      } catch { /* ignore bad data from other tabs */ }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const remove = useCallback(() => {
    try { window.localStorage.removeItem(key); } catch { /* ignore */ }
    setValue(resolve(initialValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // setValue from useState already supports updater functions
  return [value, setValue, remove];
}

export default function App() {
  const [name, setName, resetName] = useLocalStorage('demo:name', '');
  const [dark, setDark] = useLocalStorage('demo:dark', false);
  const [notes, setNotes, resetNotes] = useLocalStorage('demo:notes', []);
  const [draft, setDraft] = useState('');

  const addNote = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setNotes((prev) => [...prev, { id: Date.now(), text: draft.trim() }]);
    setDraft('');
  };

  return (
    <div className={`app ${dark ? 'dark' : ''}`}>
      <h1>Settings (persisted)</h1>

      <div className="row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <button onClick={resetName}>Clear</button>
      </div>

      <label className="row">
        <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
        Dark theme
      </label>

      <form onSubmit={addNote} className="row">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="New note" />
        <button type="submit">Add</button>
        <button type="button" onClick={resetNotes}>Clear notes</button>
      </form>

      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            {n.text}{' '}
            <button className="link" onClick={() => setNotes((p) => p.filter((x) => x.id !== n.id))}>✕</button>
          </li>
        ))}
      </ul>

      <p className="muted">
        {name ? `Hi ${name}! ` : ''}Re-run the preview – everything is restored from localStorage.
      </p>
    </div>
  );
}
