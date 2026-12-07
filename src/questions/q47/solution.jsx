import { useState, useRef, useEffect, useMemo } from 'react';

const SKILLS = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'node', label: 'Node.js' },
  { value: 'ts', label: 'TypeScript' },
  { value: 'graphql', label: 'GraphQL' },
  { value: 'jquery', label: 'jQuery (deprecated)', disabled: true },
  { value: 'redux', label: 'Redux' },
  { value: 'next', label: 'Next.js' },
];

function MultiSelect({ options, value, onChange, placeholder = 'Select…' }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(0);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selectedSet = useMemo(() => new Set(value), [value]);
  const filtered = useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(search.trim().toLowerCase())),
    [options, search]
  );

  useEffect(() => setActive(0), [search]);

  // click outside → close
  useEffect(() => {
    const onDown = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const toggle = (opt) => {
    if (!opt || opt.disabled) return;
    onChange(selectedSet.has(opt.value) ? value.filter((v) => v !== opt.value) : [...value, opt.value]);
  };

  const remove = (v) => onChange(value.filter((x) => x !== v));

  const selectableFiltered = filtered.filter((o) => !o.disabled);
  const allFilteredSelected = selectableFiltered.length > 0 && selectableFiltered.every((o) => selectedSet.has(o.value));

  const toggleAll = () => {
    if (allFilteredSelected) {
      const drop = new Set(selectableFiltered.map((o) => o.value));
      onChange(value.filter((v) => !drop.has(v)));
    } else {
      onChange([...new Set([...value, ...selectableFiltered.map((o) => o.value)])]);
    }
  };

  const onKeyDown = (e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setOpen(true);
        setActive((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (open) toggle(filtered[active]);
        else setOpen(true);
        break;
      case ' ':
        if (open && !search) { e.preventDefault(); toggle(filtered[active]); }
        break;
      case 'Backspace':
        if (!search && value.length) remove(value[value.length - 1]);
        break;
      case 'Escape':
        setOpen(false);
        break;
      default:
        setOpen(true);
    }
  };

  const labelOf = (v) => options.find((o) => o.value === v)?.label ?? v;

  return (
    <div className="multi" ref={wrapperRef}>
      <div className={`control ${open ? 'focused' : ''}`} onClick={() => { setOpen(true); inputRef.current?.focus(); }}>
        {value.map((v) => (
          <span key={v} className="chip">
            {labelOf(v)}
            <button
              type="button"
              aria-label={`Remove ${labelOf(v)}`}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); remove(v); }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={value.length ? '' : placeholder}
        />
        <span className="caret">{open ? '▴' : '▾'}</span>
      </div>

      {open && (
        <div className="menu">
          <div className="menu-actions">
            <button type="button" onClick={toggleAll} disabled={!selectableFiltered.length}>
              {allFilteredSelected ? 'Unselect all' : 'Select all'}
            </button>
            <button type="button" onClick={() => onChange([])} disabled={!value.length}>Clear</button>
          </div>
          <ul role="listbox" aria-multiselectable="true">
            {filtered.length === 0 && <li className="empty">No options</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={selectedSet.has(o.value)}
                aria-disabled={o.disabled}
                className={`${i === active ? 'active' : ''} ${o.disabled ? 'disabled' : ''}`}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()} // keep input focus
                onClick={() => toggle(o)}
              >
                <input type="checkbox" readOnly checked={selectedSet.has(o.value)} disabled={o.disabled} tabIndex={-1} />
                {o.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(['react', 'ts']);
  return (
    <div className="app">
      <h1>Multi-select</h1>
      <MultiSelect options={SKILLS} value={selected} onChange={setSelected} placeholder="Pick skills" />
      <p className="muted">Selected ({selected.length}): <code>{JSON.stringify(selected)}</code></p>
    </div>
  );
}
