import { useState } from 'react';

const LONG_TEXT =
  'React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called components. Components can hold state and receive props, and React efficiently updates the DOM when data changes.';

function truncate(text, limit) {
  const cut = text.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  // Avoid cutting mid-word when possible
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd();
}

function ReadMore({ text = '', limit = 100 }) {
  const [expanded, setExpanded] = useState(false);
  if (!text) return null;

  // Short text: nothing to toggle
  if (text.length <= limit) return <p className="text">{text}</p>;

  return (
    <p className="text">
      {expanded ? text + ' ' : `${truncate(text, limit)}… `}
      <button className="link" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}>
        {expanded ? 'Read less' : 'Read more'}
      </button>
    </p>
  );
}

export default function App() {
  return (
    <div className="wrap">
      <h1>Read More / Read Less</h1>
      <div className="card"><h3>Limit 80</h3><ReadMore text={LONG_TEXT} limit={80} /></div>
      <div className="card"><h3>Limit 150</h3><ReadMore text={LONG_TEXT} limit={150} /></div>
      <div className="card"><h3>Short text</h3><ReadMore text="Short text needs no button." limit={80} /></div>
    </div>
  );
}
