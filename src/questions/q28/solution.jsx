import { useMemo, useState } from 'react';

const DATA = [
  { id: 1, name: 'Priya', age: 29, dept: 'Engineering', salary: 120000, joined: '2021-03-14' },
  { id: 2, name: 'arjun', age: 35, dept: 'Design', salary: 95000, joined: '2018-07-01' },
  { id: 3, name: 'Zara', age: 24, dept: 'Marketing', salary: 70000, joined: '2023-01-09' },
  { id: 4, name: 'Bilal', age: 41, dept: 'Engineering', salary: 150000, joined: '2015-11-23' },
  { id: 5, name: 'Chen', age: 31, dept: 'Sales', salary: 82000, joined: '2020-05-30' },
];

const COLUMNS = [
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'age', label: 'Age', type: 'number' },
  { key: 'dept', label: 'Department', type: 'string' },
  { key: 'salary', label: 'Salary', type: 'number', format: (v) => `$${v.toLocaleString()}` },
  { key: 'joined', label: 'Joined', type: 'date' },
];

function compare(a, b, type) {
  if (type === 'number') return a - b;
  if (type === 'date') return new Date(a) - new Date(b);
  return String(a).localeCompare(String(b), undefined, { sensitivity: 'base' }); // case-insensitive
}

export default function App() {
  const [sort, setSort] = useState({ key: null, direction: 'asc' });

  // asc -> desc -> unsorted (original order)
  const handleSort = (key) =>
    setSort((s) => {
      if (s.key !== key) return { key, direction: 'asc' };
      if (s.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: 'asc' };
    });

  const rows = useMemo(() => {
    if (!sort.key) return DATA;
    const col = COLUMNS.find((c) => c.key === sort.key);
    const dir = sort.direction === 'asc' ? 1 : -1;
    return [...DATA].sort((a, b) => dir * compare(a[sort.key], b[sort.key], col.type)); // copy first!
  }, [sort]);

  return (
    <table>
      <thead>
        <tr>
          {COLUMNS.map((c) => (
            <th
              key={c.key}
              onClick={() => handleSort(c.key)}
              aria-sort={sort.key === c.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
            >
              {c.label}
              <span className="arrow">{sort.key === c.key ? (sort.direction === 'asc' ? '▲' : '▼') : '↕'}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            {COLUMNS.map((c) => (
              <td key={c.key}>{c.format ? c.format(row[c.key]) : row[c.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
