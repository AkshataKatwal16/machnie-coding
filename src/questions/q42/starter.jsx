import { useState, useMemo } from 'react';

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

const COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'department', label: 'Department' },
  { key: 'salary', label: 'Salary' },
];

export default function App() {
  // TODO: search, sort (key + direction), page, pageSize
  // TODO: filtered → sorted → paginated with useMemo

  return (
    <div>
      <h1>Employees</h1>
      <table>
        <thead>
          <tr>{COLUMNS.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {DATA.slice(0, 10).map((row) => (
            <tr key={row.id}>{COLUMNS.map((c) => <td key={c.key}>{row[c.key]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
