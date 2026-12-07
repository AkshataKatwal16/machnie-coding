import { useState } from 'react';

const FIELD_TYPES = ['text', 'email', 'number', 'textarea', 'select', 'checkbox'];

const initialSchema = [
  { id: 'f1', type: 'text', label: 'Full name', required: true },
  { id: 'f2', type: 'email', label: 'Email', required: true },
];

export default function App() {
  const [schema, setSchema] = useState(initialSchema);

  // TODO (builder): add field, edit label / required / options, reorder, delete
  // TODO (renderer): render each field from schema using a type → component map
  // TODO: controlled values, validation and submitted JSON output

  return (
    <div className="builder">
      <section>
        <h2>Builder</h2>
        {schema.map((f) => <div key={f.id}>{f.type}: {f.label}</div>)}
      </section>
      <section>
        <h2>Preview</h2>
      </section>
    </div>
  );
}
