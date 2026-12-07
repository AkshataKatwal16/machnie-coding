import { useCallback, useEffect, useRef, useState } from 'react';

const PAGE_SIZE = 10;

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef(null);
  const inFlight = useRef(false); // synchronous guard against duplicate requests

  const loadMore = useCallback(async () => {
    if (inFlight.current || !hasMore) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://dummyjson.com/products?limit=${PAGE_SIZE}&skip=${items.length}&select=title,price,thumbnail`
      );
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setItems((prev) => [...prev, ...data.products]);
      setHasMore(items.length + data.products.length < data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [items.length, hasMore]);

  // Re-create the observer whenever loadMore changes so it never uses stale state.
  // While an error is shown we stop observing; the Retry button takes over.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || error || !hasMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: '200px' } // start loading a bit before reaching the bottom
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, error, hasMore]);

  return (
    <div className="feed">
      <h2>Infinite Scroll <small>({items.length} loaded)</small></h2>
      <ul>
        {items.map((p) => (
          <li key={p.id}>
            <img src={p.thumbnail} alt="" />
            <span>{p.title}</span>
            <b>${p.price}</b>
          </li>
        ))}
      </ul>
      {loading && <p className="status">Loading…</p>}
      {error && (
        <p className="status error">
          {error} <button onClick={loadMore}>Retry</button>
        </p>
      )}
      {!hasMore && <p className="status">You reached the end 🎉</p>}
      <div ref={sentinelRef} style={{ height: 1 }} />
    </div>
  );
}
