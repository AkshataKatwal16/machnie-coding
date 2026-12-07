import { useState, useEffect } from 'react';

// TODO: implement a useState-like hook that persists to localStorage
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  return [value, setValue];
}

export default function App() {
  const [name, setName] = useLocalStorage('demo:name', '');
  // TODO: add a theme (boolean) and a notes list (array)

  return (
    <div>
      <h1>Settings (persisted)</h1>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <p>Re-run the preview – your data should still be here.</p>
    </div>
  );
}
