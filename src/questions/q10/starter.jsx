import { useState } from 'react';

const TABS = [
  { id: 'profile', label: 'Profile', content: 'This is your profile information.' },
  { id: 'settings', label: 'Settings', content: 'Change your preferences here.' },
  { id: 'billing', label: 'Billing', content: 'Manage invoices and payment methods.' },
];

function Tabs({ tabs, defaultIndex = 0 }) {
  // TODO: active index state, render buttons + active content only
  return null;
}

export default function App() {
  return (
    <div>
      <h1>Tabs</h1>
      <Tabs tabs={TABS} />
    </div>
  );
}
