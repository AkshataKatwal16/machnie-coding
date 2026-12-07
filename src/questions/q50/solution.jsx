import { useState, useEffect, useMemo, useCallback } from 'react';

const PAGE_SIZE = 12;
const SORTS = {
  relevance: { label: 'Relevance', fn: null },
  priceAsc: { label: 'Price: low → high', fn: (a, b) => a.price - b.price },
  priceDesc: { label: 'Price: high → low', fn: (a, b) => b.price - a.price },
  rating: { label: 'Top rated', fn: (a, b) => b.rating - a.rating },
};

function useDebounce(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function useProducts() {
  const [state, setState] = useState({ products: [], categories: [], status: 'loading' });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: 'loading' }));
    const get = (url) =>
      fetch(url, { signal: controller.signal }).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      });
    Promise.all([
      get('https://dummyjson.com/products?limit=100&select=title,price,rating,thumbnail,category,discountPercentage'),
      get('https://dummyjson.com/products/category-list'),
    ])
      .then(([p, c]) => setState({ products: p.products, categories: c, status: 'done' }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState((s) => ({ ...s, status: 'error' }));
      });
    return () => controller.abort();
  }, [reload]);

  return { ...state, retry: useCallback(() => setReload((n) => n + 1), []) };
}

const Stars = ({ value }) => (
  <span className="stars" aria-label={`${value} out of 5`}>
    {'★'.repeat(Math.round(value))}<span className="off">{'★'.repeat(5 - Math.round(value))}</span>
  </span>
);

export default function App() {
  const { products, categories, status, retry } = useProducts();
  const maxPrice = useMemo(() => Math.ceil(Math.max(0, ...products.map((p) => p.price))), [products]);

  const defaultFilters = { search: '', category: 'all', price: null, rating: 0, sort: 'relevance' };
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search);

  const priceLimit = filters.price ?? maxPrice;

  const update = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1); // any filter change → back to page 1
  };

  const visible = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (!q || p.title.toLowerCase().includes(q)) &&
        (filters.category === 'all' || p.category === filters.category) &&
        p.price <= priceLimit &&
        p.rating >= filters.rating
    );
    const sortFn = SORTS[filters.sort].fn;
    return sortFn ? [...list].sort(sortFn) : list;
  }, [products, debouncedSearch, filters.category, filters.rating, filters.sort, priceLimit]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  if (status === 'loading' && !products.length) return <p className="center">Loading products…</p>;
  if (status === 'error')
    return (
      <div className="center">
        <p>Could not load products.</p>
        <button onClick={retry}>Retry</button>
      </div>
    );

  return (
    <div className="plp">
      <aside className="filters">
        <h3>Filters</h3>
        <input
          type="search"
          placeholder="Search products…"
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
        />

        <label>
          Category
          <select value={filters.category} onChange={(e) => update({ category: e.target.value })}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c.replace(/-/g, ' ')}</option>)}
          </select>
        </label>

        <label>
          Max price: <b>${priceLimit}</b>
          <input
            type="range"
            min="0"
            max={maxPrice}
            value={priceLimit}
            onChange={(e) => update({ price: Number(e.target.value) })}
          />
        </label>

        <label>
          Min rating
          <select value={filters.rating} onChange={(e) => update({ rating: Number(e.target.value) })}>
            {[0, 3, 4, 4.5].map((r) => <option key={r} value={r}>{r ? `${r}★ & up` : 'Any'}</option>)}
          </select>
        </label>

        <button onClick={() => { setFilters(defaultFilters); setPage(1); }}>Clear filters</button>
      </aside>

      <main>
        <div className="topbar">
          <span>{visible.length} products</span>
          <select value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </div>

        {pageItems.length === 0 ? (
          <p className="center">No products match your filters.</p>
        ) : (
          <div className="grid">
            {pageItems.map((p) => (
              <article key={p.id} className="card">
                {p.discountPercentage >= 10 && <span className="discount">-{Math.round(p.discountPercentage)}%</span>}
                <img src={p.thumbnail} alt={p.title} loading="lazy" />
                <h4>{p.title}</h4>
                <div className="row">
                  <strong>${p.price}</strong>
                  <span><Stars value={p.rating} /> <small>{p.rating.toFixed(1)}</small></span>
                </div>
                <small className="cat">{p.category}</small>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="pager">
            <button disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} className={n === current ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button disabled={current === totalPages} onClick={() => setPage(current + 1)}>›</button>
          </div>
        )}
      </main>
    </div>
  );
}
