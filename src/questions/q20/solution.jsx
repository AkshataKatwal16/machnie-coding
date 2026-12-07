import { useEffect, useState } from 'react';

// Wraps the matching part of the text in <mark>
function Highlight({ text, query }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

export default function App() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    // Debounce: only fire the request if the user stops typing for 300ms
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        console.log('fetching', term);
        const res = await fetch(
          `https://dummyjson.com/products/search?q=${encodeURIComponent(term)}&limit=8&select=title`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();
        setSuggestions(data.products);
        setActiveIndex(-1);
      } catch (err) {
        if (err.name !== 'AbortError') setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    // Cleanup runs on every keystroke: cancel the pending timer AND any in-flight request,
    // so a stale response can never overwrite a newer one.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const select = (item) => {
    setQuery(item.title);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      select(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && query.trim();

  return (
    <div className="autocomplete">
      <h2>Autocomplete</h2>
      <div className="box">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)} // let clicks on items register first
          onKeyDown={onKeyDown}
          placeholder="Search products… (try 'pho')"
        />
        {showList && (
          <ul className="list">
            {loading && <li className="muted">Loading…</li>}
            {!loading && suggestions.length === 0 && <li className="muted">No results</li>}
            {!loading && suggestions.map((s, i) => (
              <li
                key={s.id}
                className={i === activeIndex ? 'active' : ''}
                onMouseDown={() => select(s)}
                onMouseEnter={() => setActiveIndex(i)}
              >
                <Highlight text={s.title} query={query.trim()} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
