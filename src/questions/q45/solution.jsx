import { useState, useEffect, useRef } from 'react';

function useDebounce(value, delay) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function Highlight({ text, query }) {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'ig'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>
  );
}

function Typeahead({ onSelect, minChars = 2 }) {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query.trim(), 300);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | error | done
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const cache = useRef(new Map());
  const wrapperRef = useRef(null);

  // Fetch on debounced query change
  useEffect(() => {
    if (debounced.length < minChars) {
      setResults([]);
      setStatus('idle');
      return;
    }
    if (cache.current.has(debounced)) {
      setResults(cache.current.get(debounced));
      setStatus('done');
      return;
    }
    const controller = new AbortController();
    setStatus('loading');
    fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(debounced)}&limit=8&select=title,price,thumbnail,category`, {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        cache.current.set(debounced, data.products);
        setResults(data.products);
        setStatus('done');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });
    return () => controller.abort(); // stale request is cancelled
  }, [debounced, minChars]);

  // Reset highlighted option whenever results change
  useEffect(() => setActive(-1), [results]);

  // Close on outside click
  useEffect(() => {
    const onDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const choose = (item) => {
    onSelect(item);
    setQuery(item.title);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) setOpen(true);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : -1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showDropdown = open && debounced.length >= minChars;

  return (
    <div className="typeahead" ref={wrapperRef}>
      <input
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls="ta-list"
        aria-activedescendant={active >= 0 ? `ta-opt-${active}` : undefined}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search products… (try 'phone')"
      />
      {status === 'loading' && <span className="spinner" aria-hidden />}

      {showDropdown && (
        <ul id="ta-list" role="listbox" className="dropdown">
          {status === 'error' && <li className="info error">Failed to load results.</li>}
          {status === 'done' && results.length === 0 && <li className="info">No results for “{debounced}”</li>}
          {results.map((item, i) => (
            <li
              key={item.id}
              id={`ta-opt-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()} // keep focus in input
              onClick={() => choose(item)}
            >
              <img src={item.thumbnail} alt="" />
              <div>
                <div><Highlight text={item.title} query={debounced} /></div>
                <small>{item.category} · ${item.price}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(null);
  return (
    <div className="app">
      <h1>Typeahead</h1>
      <Typeahead onSelect={setSelected} />
      {selected && (
        <div className="selected">
          <img src={selected.thumbnail} alt="" />
          <div>
            <strong>{selected.title}</strong>
            <div>${selected.price}</div>
          </div>
        </div>
      )}
    </div>
  );
}
