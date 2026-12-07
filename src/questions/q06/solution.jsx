import { useState } from 'react';

const FRUITS = [
  'Apple', 'Apricot', 'Avocado', 'Banana', 'Blackberry', 'Blueberry', 'Cherry', 'Coconut',
  'Dragonfruit', 'Grape', 'Guava', 'Kiwi', 'Lemon', 'Lime', 'Mango', 'Orange', 'Papaya',
  'Peach', 'Pineapple', 'Strawberry',
];

// Wraps the matched substring in <mark>
function Highlight({ text, query }) {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

export default function App() {
  const [query, setQuery] = useState('');

  // Derived data – no need to keep the filtered list in state
  const q = query.trim().toLowerCase();
  const results = FRUITS.filter((f) => f.toLowerCase().includes(q));

  return (
    <div className="search">
      <h1>Search Filter</h1>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search fruits…"
        aria-label="Search fruits"
      />
      <p className="count">{results.length} of {FRUITS.length} fruits</p>

      {results.length === 0 ? (
        <p className="empty">No results for “{query.trim()}”</p>
      ) : (
        <ul>
          {results.map((fruit) => (
            <li key={fruit}><Highlight text={fruit} query={q} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
