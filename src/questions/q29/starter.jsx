import { useState } from 'react';

const ITEMS = ['Apples', 'Bananas', 'Cherries', 'Dates', 'Elderberries'].map((name, i) => ({ id: i + 1, name }));

export default function App() {
  const [items, setItems] = useState(ITEMS);
  const [selected, setSelected] = useState(new Set());

  // TODO: toggleOne(id), toggleAll(), allChecked, someChecked, indeterminate via ref

  return (
    <div>
      <label>
        <input type="checkbox" /> Select all
      </label>
      {/* TODO: list of item checkboxes */}
    </div>
  );
}
