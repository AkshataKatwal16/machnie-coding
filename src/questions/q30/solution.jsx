import { useState } from 'react';

const INITIAL = ['Write requirements', 'Design components', 'Implement logic', 'Handle edge cases', 'Explain the code'];

// Pure helper: returns a new array with the item moved from -> to
function move(list, from, to) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export default function App() {
  const [items, setItems] = useState(INITIAL);
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  const reset = () => { setDragIndex(null); setOverIndex(null); };

  const onDrop = (index) => {
    if (dragIndex !== null && dragIndex !== index) {
      setItems((list) => move(list, dragIndex, index));
    }
    reset();
  };

  // Keyboard alternative: Alt + ArrowUp / ArrowDown
  const onKeyDown = (e, index) => {
    if (!e.altKey) return;
    const to = e.key === 'ArrowUp' ? index - 1 : e.key === 'ArrowDown' ? index + 1 : null;
    if (to === null || to < 0 || to >= items.length) return;
    e.preventDefault();
    setItems((list) => move(list, index, to));
    // keep focus on the moved item after re-render
    requestAnimationFrame(() => document.querySelectorAll('li')[to]?.focus());
  };

  return (
    <div>
      <h2>Interview steps</h2>
      <p className="muted">Drag to reorder (or focus an item and press Alt + ↑/↓)</p>
      <ul>
        {items.map((item, index) => (
          <li
            key={item}
            tabIndex={0}
            draggable
            className={[
              index === dragIndex && 'dragging',
              index === overIndex && index !== dragIndex && (dragIndex < index ? 'over-below' : 'over-above'),
            ].filter(Boolean).join(' ')}
            onDragStart={(e) => {
              setDragIndex(index);
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', item); // Firefox needs data to start a drag
            }}
            onDragEnter={() => setOverIndex(index)}
            onDragOver={(e) => e.preventDefault()} // required, otherwise drop is not allowed
            onDrop={(e) => { e.preventDefault(); onDrop(index); }}
            onDragEnd={reset} // fires even when dropped outside the list
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            <span className="handle">⠿</span>
            <span className="num">{index + 1}</span>
            {item}
          </li>
        ))}
      </ul>
      <pre>{JSON.stringify(items, null, 1)}</pre>
    </div>
  );
}
