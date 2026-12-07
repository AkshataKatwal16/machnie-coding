import { useState, useEffect } from 'react';

function Clock() {
  // TODO: now state (Date), update every second in useEffect (with cleanup!)
  // TODO: 12h / 24h toggle
  return <div className="clock">00:00:00</div>;
}

export default function App() {
  return (
    <div>
      <h1>Digital Clock</h1>
      <Clock />
    </div>
  );
}
