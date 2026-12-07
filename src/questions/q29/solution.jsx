import { useEffect, useRef, useState } from 'react';

const ITEMS = ['Apples', 'Bananas', 'Cherries', 'Dates', 'Elderberries'].map((name, i) => ({ id: i + 1, name }));

export default function App() {
  const [items, setItems] = useState(ITEMS);
  const [selected, setSelected] = useState(() => new Set());
  const masterRef = useRef(null);

  const allChecked = items.length > 0 && items.every((i) => selected.has(i.id));
  const someChecked = items.some((i) => selected.has(i.id));

  // `indeterminate` is a DOM property only - it has no HTML attribute / JSX prop
  useEffect(() => {
    masterRef.current.indeterminate = someChecked && !allChecked;
  }, [someChecked, allChecked]);

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev); // never mutate the Set in state
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(items.map((i) => i.id)));

  const deleteSelected = () => {
    setItems((prev) => prev.filter((i) => !selected.has(i.id)));
    setSelected(new Set());
  };

  const count = items.filter((i) => selected.has(i.id)).length;

  return (
    <div className="box">
      <div className="header">
        <label>
          <input
            ref={masterRef}
            type="checkbox"
            checked={allChecked}
            onChange={toggleAll}
            disabled={items.length === 0}
          />
          Select all
        </label>
        <span className="muted">{count} of {items.length} selected</span>
      </div>

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <label>
              <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggleOne(item.id)} />
              {item.name}
            </label>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="muted">No items left.</p>}

      <div className="footer">
        <button className="danger" disabled={count === 0} onClick={deleteSelected}>Delete selected</button>
        <button className="ghost" onClick={() => { setItems(ITEMS); setSelected(new Set()); }}>Reset</button>
      </div>
    </div>
  );
}
