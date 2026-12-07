import { useState } from 'react';

function ProgressBar({ value }) {
  // TODO: clamp the value, render the track + fill, color by value, aria attributes
  return <div className="track" />;
}

export default function App() {
  const [value, setValue] = useState(30);

  return (
    <div>
      <h2>Progress Bar</h2>
      <ProgressBar value={value} />
      {/* TODO: -10 / +10 buttons, slider, simulate loading */}
    </div>
  );
}
