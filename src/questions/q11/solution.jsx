import { useState, useEffect } from 'react';

const FAQS = [
  { id: 1, title: 'What is React?', content: 'A JavaScript library for building user interfaces.' },
  { id: 2, title: 'What is JSX?', content: 'A syntax extension that lets you write HTML-like markup inside JavaScript.' },
  { id: 3, title: 'What are hooks?', content: 'Functions like useState and useEffect that let you use React features in function components.' },
];

// Presentational: all state comes from props
function AccordionItem({ id, title, content, isOpen, onToggle }) {
  return (
    <div className={`item ${isOpen ? 'open' : ''}`}>
      <button
        className="header"
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
        aria-controls={`panel-${id}`}
      >
        <span>{title}</span>
        <span className="icon">{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && <div className="content" id={`panel-${id}`}>{content}</div>}
    </div>
  );
}

function Accordion({ items, allowMultiple = false }) {
  const [openIds, setOpenIds] = useState([]);

  // When switching to single mode keep at most one item open
  useEffect(() => {
    if (!allowMultiple) setOpenIds((ids) => ids.slice(0, 1));
  }, [allowMultiple]);

  const toggle = (id) => {
    setOpenIds((ids) => {
      const isOpen = ids.includes(id);
      if (allowMultiple) return isOpen ? ids.filter((x) => x !== id) : [...ids, id];
      return isOpen ? [] : [id];
    });
  };

  return (
    <div className="accordion">
      {items.map((item) => (
        <AccordionItem key={item.id} {...item} isOpen={openIds.includes(item.id)} onToggle={toggle} />
      ))}
    </div>
  );
}

export default function App() {
  const [multiple, setMultiple] = useState(false);
  return (
    <div className="wrap">
      <h1>FAQ</h1>
      <label className="mode">
        <input type="checkbox" checked={multiple} onChange={(e) => setMultiple(e.target.checked)} />
        Allow multiple open
      </label>
      <Accordion items={FAQS} allowMultiple={multiple} />
    </div>
  );
}
