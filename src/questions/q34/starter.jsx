import { useEffect, useRef, useState } from 'react';

export default function App() {
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(10);
  const [remaining, setRemaining] = useState(10); // in seconds
  const intervalRef = useRef(null);

  // TODO: start, pause, resume, reset
  // TODO: stop at 0 and show "Time's up!"
  // TODO: clear the interval on unmount

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <div>
      <h2>Countdown</h2>
      <h1>{mm}:{ss}</h1>
      {/* TODO: inputs + controls */}
    </div>
  );
}
