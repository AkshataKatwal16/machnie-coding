import { useState } from 'react';

const LONG_TEXT =
  'React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called components. Components can hold state and receive props, and React efficiently updates the DOM when data changes.';

function ReadMore({ text, limit = 100 }) {
  // TODO: expanded state, truncate when not expanded, toggle button
  return <p>{text}</p>;
}

export default function App() {
  return (
    <div className="wrap">
      <h1>Read More / Read Less</h1>
      <ReadMore text={LONG_TEXT} limit={80} />
    </div>
  );
}
