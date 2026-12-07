import { useState, useRef, useEffect } from 'react';

const SKILLS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'node', label: 'Node.js' },
  { value: 'ts', label: 'TypeScript' },
  { value: 'graphql', label: 'GraphQL' },
];

// TODO: implement a reusable controlled MultiSelect
function MultiSelect({ options, value, onChange, placeholder }) {
  return <div className="multi">{placeholder}</div>;
}

export default function App() {
  const [selected, setSelected] = useState(['react']);
  return (
    <div>
      <h1>Multi-select</h1>
      <MultiSelect options={SKILLS} value={selected} onChange={setSelected} placeholder="Pick skills" />
      <pre>{JSON.stringify(selected)}</pre>
    </div>
  );
}
