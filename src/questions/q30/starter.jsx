import { useState } from 'react';

const INITIAL = ['Write requirements', 'Design components', 'Implement logic', 'Handle edge cases', 'Explain the code'];

export default function App() {
  const [items, setItems] = useState(INITIAL);
  // TODO: dragIndex + overIndex state

  // TODO: onDragStart, onDragOver (preventDefault!), onDrop, onDragEnd

  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
