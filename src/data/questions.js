// Shared constants (safe for both server and client).
// The question content itself is read on the server (src/lib/questions-server.js) and handed to the client.

export const LEVELS = [
  { key: 'basic', label: 'Basic', range: '1–15' },
  { key: 'intermediate', label: 'Intermediate', range: '16–35' },
  { key: 'advanced', label: 'Advanced', range: '36–50' },
];

// "Most important questions to prepare first" → question ids
export const PRIORITY = [
  { id: 16, label: 'Todo App with Add, Edit and Delete' },
  { id: 17, label: 'Search Filter using API' },
  { id: 18, label: 'Pagination' },
  { id: 20, label: 'Debounced Autocomplete Search' },
  { id: 22, label: 'Shopping Cart' },
  { id: 32, label: 'Form Validation' },
  { id: 11, label: 'Accordion' },
  { id: 10, label: 'Tabs Component' },
  { id: 12, label: 'Modal / Popup' },
  { id: 29, label: 'Select All Checkboxes' },
  { id: 33, label: 'OTP Input' },
  { id: 21, label: 'Fetch API and Display Data' },
  { id: 36, label: 'Custom useFetch Hook' },
  { id: 37, label: 'Custom useDebounce Hook' },
  { id: 28, label: 'Sortable Table' },
];

export const DEFAULT_STARTER = `import { useState } from 'react';

export default function App() {
  // TODO: build your solution here
  return <h2>Start coding…</h2>;
}
`;
