import { useState } from 'react';

const ITEMS = Array.from({ length: 95 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));

// Returns e.g. [1, '…', 4, 5, 6, '…', 10]
function getPageNumbers(current, total, siblings = 1) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, current - siblings);
  const end = Math.min(total - 1, current + siblings);
  const pages = [1];
  if (start > 2) pages.push('…');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
}

export default function App() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const totalPages = Math.max(1, Math.ceil(ITEMS.length / pageSize));
  const start = (page - 1) * pageSize;
  const visible = ITEMS.slice(start, start + pageSize);

  const changeSize = (e) => {
    setPageSize(Number(e.target.value));
    setPage(1); // the old page might not exist any more
  };

  return (
    <div className="pager">
      <h2>Pagination</h2>
      <ul className="list">
        {visible.map((item) => <li key={item.id}>{item.name}</li>)}
      </ul>

      <div className="meta">
        <span>Showing {start + 1}–{Math.min(start + pageSize, ITEMS.length)} of {ITEMS.length}</span>
        <label>
          Per page{' '}
          <select value={pageSize} onChange={changeSize}>
            {[5, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>

      <nav className="pages">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>‹ Prev</button>
        {getPageNumbers(page, totalPages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="gap">…</span>
          ) : (
            <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
          )
        )}
        <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Next ›</button>
      </nav>
    </div>
  );
}
