import { useState, useEffect, useRef } from 'react';

// API: https://dummyjson.com/products/search?q=phone&limit=8

export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  // TODO: debounce query, fetch (abort stale requests), cache results
  // TODO: loading / error / empty states
  // TODO: keyboard navigation (↑ ↓ Enter Esc) and click outside to close
  // TODO: highlight the matching text

  return (
    <div>
      <h1>Typeahead</h1>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" />
      <ul>
        {results.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
    </div>
  );
}
