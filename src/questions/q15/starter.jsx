import { useState } from 'react';

function StarRating({ max = 5, value, onChange }) {
  // TODO: hover state; render `max` star buttons; highlight up to hover || value
  return <div className="stars">☆☆☆☆☆</div>;
}

export default function App() {
  // TODO: rating state
  return (
    <div>
      <h1>Star Rating</h1>
      <StarRating />
    </div>
  );
}
