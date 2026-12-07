import { useEffect, useRef, useState } from 'react';

const PAGE_SIZE = 10;

export default function App() {
  const [items, setItems] = useState([]);
  // TODO: loading, error, hasMore state
  const sentinelRef = useRef(null);

  // TODO: a function that loads the next page:
  // https://dummyjson.com/products?limit=10&skip=<items.length>

  useEffect(() => {
    // TODO: IntersectionObserver on sentinelRef that loads more when it becomes visible
  }, []);

  return (
    <div>
      <h2>Infinite Scroll</h2>
      {/* TODO: render items */}
      <div ref={sentinelRef} />
    </div>
  );
}
