import { useState } from 'react';

const DATA = [
  { id: 1, name: 'Priya', age: 29, dept: 'Engineering', salary: 120000, joined: '2021-03-14' },
  { id: 2, name: 'arjun', age: 35, dept: 'Design', salary: 95000, joined: '2018-07-01' },
  { id: 3, name: 'Zara', age: 24, dept: 'Marketing', salary: 70000, joined: '2023-01-09' },
  { id: 4, name: 'Bilal', age: 41, dept: 'Engineering', salary: 150000, joined: '2015-11-23' },
  { id: 5, name: 'Chen', age: 31, dept: 'Sales', salary: 82000, joined: '2020-05-30' },
];

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age' },
  { key: 'dept', label: 'Department' },
  { key: 'salary', label: 'Salary' },
  { key: 'joined', label: 'Joined' },
];

export default function App() {
  const [sort, setSort] = useState({ key: null, direction: 'asc' });

  // TODO: handleSort(key) and a sorted copy of DATA

  return (
    <table>
      <thead>
        <tr>{COLUMNS.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
      </thead>
      <tbody>
        {/* TODO: render sorted rows */}
      </tbody>
    </table>
  );
}
