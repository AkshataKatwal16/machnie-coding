import { useEffect, useRef, useState } from 'react';

const format = (total) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

export default function App() {
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(10);
  const [remaining, setRemaining] = useState(10);   // seconds left
  const [status, setStatus] = useState('idle');     // idle | running | paused | done
  const intervalRef = useRef(null);  // interval id - doesn't need to trigger renders
  const endTimeRef = useRef(0);      // timestamp when the countdown should hit 0

  const initial = Math.max(0, Number(minutes) * 60 + Number(seconds)); // 90s => 01:30 automatically

  const stop = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  // Timestamp-based ticking: no drift even if the tab is throttled
  const run = (secondsLeft) => {
    stop(); // never allow two intervals at once
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setStatus('running');
    intervalRef.current = setInterval(() => {
      const left = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        stop();
        setStatus('done');
      }
    }, 250);
  };

  const start = () => {
    if (initial <= 0) return;
    setRemaining(initial);
    run(initial);
  };
  const pause = () => { stop(); setStatus('paused'); };
  const resume = () => run(remaining);
  const reset = () => { stop(); setRemaining(initial); setStatus('idle'); };

  // Keep the display in sync with the inputs while idle
  useEffect(() => {
    if (status === 'idle') setRemaining(initial);
  }, [initial, status]);

  useEffect(() => stop, []); // clear on unmount

  const running = status === 'running';

  return (
    <div className="timer">
      <h2>Countdown</h2>
      <div className="inputs">
        <label>Min <input type="number" min="0" value={minutes} disabled={status !== 'idle'} onChange={(e) => setMinutes(e.target.value)} /></label>
        <label>Sec <input type="number" min="0" value={seconds} disabled={status !== 'idle'} onChange={(e) => setSeconds(e.target.value)} /></label>
      </div>

      <div className={`display ${status === 'done' ? 'done' : ''} ${running && remaining <= 5 ? 'urgent' : ''}`}>
        {format(remaining)}
      </div>
      {status === 'done' && <p className="msg">⏰ Time's up!</p>}

      <div className="controls">
        {status === 'idle' && <button onClick={start} disabled={initial <= 0}>Start</button>}
        {running && <button onClick={pause}>Pause</button>}
        {status === 'paused' && <button onClick={resume}>Resume</button>}
        <button className="ghost" onClick={reset} disabled={status === 'idle'}>Reset</button>
      </div>
    </div>
  );
}
