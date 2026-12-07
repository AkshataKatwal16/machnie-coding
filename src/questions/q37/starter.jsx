import { useState, useEffect } from 'react';

// TODO: implement
function useDebounce(value, delay = 500) {
  return value;
}

export default function App() {
  const [text, setText] = useState('');
  const debounced = useDebounce(text, 500);

  // TODO: count how many times a "search" would fire using `debounced`

  return (
    <div>
      <h1>useDebounce demo</h1>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type fast…" />
      <p>Live: {text}</p>
      <p>Debounced: {debounced}</p>
    </div>
  );
}
