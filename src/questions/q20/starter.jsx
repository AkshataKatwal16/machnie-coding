import { useEffect, useState } from 'react';

export default function App() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  // TODO: loading, open, activeIndex state

  useEffect(() => {
    // TODO: debounce 300ms, then fetch
    // https://dummyjson.com/products/search?q=${query}&limit=8
    // Don't forget the cleanup (clearTimeout + abort)
  }, [query]);

  return (
    <div className="autocomplete">
      <h2>Autocomplete</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" />
      {/* TODO: suggestions dropdown with keyboard navigation */}
    </div>
  );
}
