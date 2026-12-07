import { useState } from 'react';

const FIELD_TYPES = ['text', 'email', 'number', 'textarea', 'select', 'checkbox'];

const initialSchema = [
  { id: 'f1', type: 'text', label: 'Full name', required: true },
  { id: 'f2', type: 'email', label: 'Email', required: true },
  { id: 'f3', type: 'select', label: 'Role', required: false, options: 'Frontend, Backend, Fullstack' },
  { id: 'f4', type: 'checkbox', label: 'I accept the terms', required: true },
];

let counter = 5;
const parseOptions = (s = '') => s.split(',').map((o) => o.trim()).filter(Boolean);

/* ---------- field renderers (type → component) ---------- */
const TextInput = ({ field, value = '', onChange }) => (
  <input type={field.type} value={value} onChange={(e) => onChange(e.target.value)} />
);
const TextArea = ({ value = '', onChange }) => (
  <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
);
const SelectInput = ({ field, value = '', onChange }) => {
  const opts = parseOptions(field.options);
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{opts.length ? '— choose —' : '(add options in the builder)'}</option>
      {opts.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
};
const CheckboxInput = ({ value = false, onChange }) => (
  <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
);

const FIELD_COMPONENTS = {
  text: TextInput,
  email: TextInput,
  number: TextInput,
  textarea: TextArea,
  select: SelectInput,
  checkbox: CheckboxInput,
};

/* ---------- validation ---------- */
function validate(schema, values) {
  const errors = {};
  for (const f of schema) {
    const v = values[f.id];
    const empty = v === undefined || v === '' || v === false;
    if (f.required && empty) {
      errors[f.id] = f.type === 'checkbox' ? 'Must be checked' : 'Required';
    } else if (!empty && f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) {
      errors[f.id] = 'Invalid email';
    } else if (!empty && f.type === 'number' && Number.isNaN(Number(v))) {
      errors[f.id] = 'Must be a number';
    }
  }
  return errors;
}

/* ---------- builder panel ---------- */
function Builder({ schema, setSchema }) {
  const [newType, setNewType] = useState('text');

  const update = (id, patch) => setSchema((s) => s.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const remove = (id) => setSchema((s) => s.filter((f) => f.id !== id));
  const move = (index, dir) =>
    setSchema((s) => {
      const target = index + dir;
      if (target < 0 || target >= s.length) return s;
      const copy = [...s];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  const add = () =>
    setSchema((s) => [
      ...s,
      { id: `f${counter++}`, type: newType, label: `New ${newType} field`, required: false, ...(newType === 'select' ? { options: 'Option A, Option B' } : {}) },
    ]);

  return (
    <section className="panel">
      <h2>Builder</h2>
      {schema.map((f, i) => (
        <div key={f.id} className="field-card">
          <div className="field-head">
            <span className="type">{f.type}</span>
            <div className="tools">
              <button onClick={() => move(i, -1)} disabled={i === 0} title="Move up">↑</button>
              <button onClick={() => move(i, 1)} disabled={i === schema.length - 1} title="Move down">↓</button>
              <button onClick={() => remove(f.id)} title="Delete" className="danger">✕</button>
            </div>
          </div>
          <input value={f.label} onChange={(e) => update(f.id, { label: e.target.value })} placeholder="Label" />
          {f.type === 'select' && (
            <input
              value={f.options ?? ''}
              onChange={(e) => update(f.id, { options: e.target.value })}
              placeholder="Options, comma separated"
            />
          )}
          <label className="inline">
            <input type="checkbox" checked={f.required} onChange={(e) => update(f.id, { required: e.target.checked })} />
            Required
          </label>
        </div>
      ))}
      <div className="add-row">
        <select value={newType} onChange={(e) => setNewType(e.target.value)}>
          {FIELD_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button onClick={add}>+ Add field</button>
      </div>
    </section>
  );
}

/* ---------- renderer panel ---------- */
function FormRenderer({ schema }) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  // Only keep values for fields that still exist
  const liveIds = new Set(schema.map((f) => f.id));

  const onSubmit = (e) => {
    e.preventDefault();
    const clean = Object.fromEntries(Object.entries(values).filter(([k]) => liveIds.has(k)));
    const errs = validate(schema, clean);
    setErrors(errs);
    if (Object.keys(errs).length) return setSubmitted(null);
    // Output keyed by label for readability
    setSubmitted(Object.fromEntries(schema.map((f) => [f.label || f.id, clean[f.id] ?? (f.type === 'checkbox' ? false : '')])));
  };

  return (
    <section className="panel">
      <h2>Preview</h2>
      {schema.length === 0 && <p className="muted">Add a field to get started.</p>}
      <form onSubmit={onSubmit} noValidate>
        {schema.map((f) => {
          const Component = FIELD_COMPONENTS[f.type];
          const error = liveIds.has(f.id) && errors[f.id];
          return (
            <div key={f.id} className={`form-row ${f.type === 'checkbox' ? 'checkbox' : ''}`}>
              <label>
                {f.label || <em>untitled</em>} {f.required && <span className="req">*</span>}
              </label>
              <Component
                field={f}
                value={values[f.id]}
                onChange={(v) => {
                  setValues((prev) => ({ ...prev, [f.id]: v }));
                  setErrors((prev) => ({ ...prev, [f.id]: undefined }));
                }}
              />
              {error && <small className="error">{error}</small>}
            </div>
          );
        })}
        {schema.length > 0 && <button type="submit" className="primary">Submit</button>}
      </form>
      {submitted && <pre className="output">{JSON.stringify(submitted, null, 2)}</pre>}
    </section>
  );
}

export default function App() {
  const [schema, setSchema] = useState(initialSchema);
  return (
    <div className="builder">
      <Builder schema={schema} setSchema={setSchema} />
      <FormRenderer schema={schema} />
    </div>
  );
}
