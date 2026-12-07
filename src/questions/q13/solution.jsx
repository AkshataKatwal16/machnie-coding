import { useState, useEffect } from 'react';

const pad = (n) => String(n).padStart(2, '0');

function formatTime(date, is24h) {
  let h = date.getHours();
  const m = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  if (is24h) return { time: `${pad(h)}:${m}:${s}`, period: '' };
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12; // 0 -> 12, 13 -> 1
  return { time: `${pad(h)}:${m}:${s}`, period };
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  const [is24h, setIs24h] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    console.log('interval started', id);
    // Cleanup: without this, intervals pile up and leak after unmount
    return () => {
      clearInterval(id);
      console.log('interval cleared', id);
    };
  }, []);

  const { time, period } = formatTime(now, is24h);
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="clock">
      <div className="time">
        {time}
        {period && <span className="period">{period}</span>}
      </div>
      <div className="date">{date}</div>
      <button onClick={() => setIs24h((v) => !v)}>Switch to {is24h ? '12' : '24'}-hour</button>
    </div>
  );
}

export default function App() {
  const [visible, setVisible] = useState(true);
  return (
    <div>
      <h1>Digital Clock</h1>
      <button className="secondary" onClick={() => setVisible((v) => !v)}>
        {visible ? 'Hide' : 'Show'} clock (check console for cleanup)
      </button>
      {visible && <Clock />}
    </div>
  );
}
