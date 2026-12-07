import { useState } from 'react';

const TABS = [
  { id: 'profile', label: 'Profile', content: 'This is your profile information.' },
  { id: 'settings', label: 'Settings', content: 'Change your preferences here.' },
  { id: 'billing', label: 'Billing', content: 'Manage invoices and payment methods.' },
];

function Tabs({ tabs = [], defaultIndex = 0 }) {
  const safeDefault = defaultIndex >= 0 && defaultIndex < tabs.length ? defaultIndex : 0;
  const [active, setActive] = useState(safeDefault);

  if (!tabs.length) return <p>No tabs to display.</p>;

  // Arrow keys move between tabs (wrapping around)
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') setActive((i) => (i + 1) % tabs.length);
    if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + tabs.length) % tabs.length);
  };

  const current = tabs[active];

  return (
    <div className="tabs">
      <div className="tablist" role="tablist" onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={i === active}
            aria-controls={`panel-${tab.id}`}
            tabIndex={i === active ? 0 : -1}
            className={i === active ? 'active' : ''}
            onClick={() => setActive(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Only the active panel is rendered */}
      <div className="panel" role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`}>
        {current.content}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div>
      <h1>Tabs</h1>
      <Tabs tabs={TABS} />
      <h3>Starts on “Billing” (defaultIndex=2)</h3>
      <Tabs tabs={TABS} defaultIndex={2} />
    </div>
  );
}
