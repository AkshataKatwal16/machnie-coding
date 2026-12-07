import { useState } from 'react';

const ITEMS = Array.from({ length: 95 }, (_, i) => `Item ${i + 1}`);

export default function App() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // TODO: compute totalPages and the slice of ITEMS for the current page

  return (
    <div>
      <h2>Pagination</h2>
      {/* TODO: list, page-size select, Prev / page numbers / Next */}
    </div>
  );
}
