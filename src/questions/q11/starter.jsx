import { useState } from 'react';

const FAQS = [
  { id: 1, title: 'What is React?', content: 'A JavaScript library for building user interfaces.' },
  { id: 2, title: 'What is JSX?', content: 'A syntax extension that lets you write HTML-like markup inside JavaScript.' },
  { id: 3, title: 'What are hooks?', content: 'Functions like useState and useEffect that let you use React features in function components.' },
];

// TODO: AccordionItem (presentational) – title, content, isOpen, onToggle
// TODO: Accordion – owns which items are open, supports allowMultiple

export default function App() {
  return (
    <div className="wrap">
      <h1>FAQ</h1>
      {/* TODO: <Accordion items={FAQS} /> */}
    </div>
  );
}
