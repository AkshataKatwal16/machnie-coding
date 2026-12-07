import { useState, useRef, useEffect } from 'react';

const COUNTRIES = ['India', 'United States', 'Germany', 'Japan', 'Brazil', 'Canada', 'Australia'];

function Dropdown({ options, placeholder }) {
  // TODO: open state, selected state
  // TODO: close when clicking outside / pressing Escape

  return (
    <div className="dropdown">
      <button className="trigger">{placeholder} ▾</button>
      {/* TODO: options menu */}
    </div>
  );
}

export default function App() {
  return (
    <div>
      <h1>Dropdown</h1>
      <Dropdown options={COUNTRIES} placeholder="Select a country" />
    </div>
  );
}
