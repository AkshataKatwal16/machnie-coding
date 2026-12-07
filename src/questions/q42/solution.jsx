import { useState, useMemo, useDeferredValue, useEffect } from 'react';

const DEPTS = ['Engineering', 'Design', 'Sales', 'Marketing', 'HR'];
const FIRST = ['Asha', 'Ravi', 'Meera', 'John', 'Sara', 'Karan', 'Priya', 'Leo', 'Nina', 'Omar'];
const LAST = ['Sharma', 'Patel', 'Smith', 'Khan', 'Rao', 'Brown', 'Iyer', 'Lee'];

const DATA = Array.from({ length: 1000 }, (_, i) => {
  const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`;
  return {
    id: i + 1,
    name,
    email: `${name.toLowerCase().replace(' ', '.')}${i}@corp.com`,
    department: DEPTS[(i * 3) % DEPTS.length],
    salary: 30000 + ((i * 7919) % 90000),
  };
});

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

const COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name', searchable: true },
  { key: 'email', label: 'Email', searchable: true },
  { key: 'department', label: 'Department', searchable: true },
  { key: 'salary', label: 'Salary', render: (v) => currency.format(v) },
];

/* ---------- reusable table ---------- */
function DataTable({ rows, columns, pageSizes = [10, 25, 50] }) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query); // keep typing snappy
  const [sort, setSort] = useState({ key: null, dir: null }); // dir: 'asc' | 'desc' | null
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[0]);

  const searchKeys = useMemo(() => columns.filter((c) => c.searchable).map((c) => c.key), [columns]);

  // 1. filter
  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => searchKeys.some((k) => String(r[k]).toLowerCase().includes(q)));
  }, [rows, deferredQuery, searchKeys]);

  // 2. sort (copy first – never mutate props)
  const sorted = useMemo(() => {
    if (!sort.key) return filtered;
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const x = a[sort.key], y = b[sort.key];
      const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return cmp * factor;
    });
  }, [filtered, sort]);

  // 3. paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = sorted.slice(start, start + pageSize);

  // Reset to page 1 whenever the query or page size changes
  useEffect(() => setPage(1), [deferredQuery, pageSize]);

  const toggleSort = (key) =>
    setSort((s) => {
      if (s.key !== key) return { key, dir: 'asc' };
      if (s.dir === 'asc') return { key, dir: 'desc' };
      return { key: null, dir: null }; // third click clears
    });

  const pageNumbers = useMemo(() => {
    // compact window: 1 … 4 5 [6] 7 8 … 40
    const set = new Set([1, totalPages, safePage - 1, safePage, safePage + 1].filter((p) => p >= 1 && p <= totalPages));
    const list = [...set].sort((a, b) => a - b);
    const out = [];
    list.forEach((p, i) => {
      if (i && p - list[i - 1] > 1) out.push('…' + p);
      out.push(p);
    });
    return out;
  }, [safePage, totalPages]);

  return (
    <div className="table-wrap">
      <div className="toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, department…"
        />
        <label>
          Rows:{' '}
          <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
            {pageSizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>

      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} onClick={() => toggleSort(c.key)} aria-sort={sort.key === c.key ? `${sort.dir}ending` : 'none'}>
                {c.label}
                <span className="arrow">{sort.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ' ⇅'}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.length === 0 ? (
            <tr><td colSpan={columns.length} className="empty">No matching rows</td></tr>
          ) : (
            pageRows.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => <td key={c.key}>{c.render ? c.render(row[c.key], row) : row[c.key]}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="footer">
        <span>
          {sorted.length ? `Showing ${start + 1}–${start + pageRows.length} of ${sorted.length}` : '0 results'}
        </span>
        <div className="pager">
          <button disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>‹ Prev</button>
          {pageNumbers.map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="gap">…</span>
            ) : (
              <button key={p} className={p === safePage ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
            )
          )}
          <button disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>Next ›</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div>
      <h1>Employees</h1>
      <DataTable rows={DATA} columns={COLUMNS} />
    </div>
  );
}
