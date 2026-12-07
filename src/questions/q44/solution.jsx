import { createContext, useContext, useState, useCallback, useMemo, useEffect, useRef } from 'react';

const ToastContext = createContext(null);
const MAX_TOASTS = 5;
const ICONS = { success: '✅', error: '⛔', info: 'ℹ️', warning: '⚠️' };
let uid = 0;

/* ---------- single toast: owns its own timer ---------- */
function Toast({ toast, onClose }) {
  const { id, type, message, duration } = toast;
  const sticky = !duration || duration === Infinity;
  const remaining = useRef(duration);
  const startedAt = useRef(0);
  const timer = useRef(null);
  const [paused, setPaused] = useState(false);

  const start = useCallback(() => {
    if (sticky) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(() => onClose(id), remaining.current);
  }, [id, onClose, sticky]);

  const pause = () => {
    if (sticky) return;
    clearTimeout(timer.current);
    remaining.current -= Date.now() - startedAt.current;
    setPaused(true);
  };

  const resume = () => {
    if (sticky) return;
    setPaused(false);
    start();
  };

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current); // cleanup on close/unmount
  }, [start]);

  return (
    <div className={`toast ${type}`} role="status" onMouseEnter={pause} onMouseLeave={resume}>
      <span className="icon">{ICONS[type]}</span>
      <span className="msg">{message}</span>
      <button className="close" onClick={() => onClose(id)} aria-label="Dismiss">×</button>
      {!sticky && (
        <div
          className="progress"
          style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
        />
      )}
    </div>
  );
}

/* ---------- provider ---------- */
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback((type, message, { duration = 3000 } = {}) => {
    const id = ++uid;
    setToasts((list) => [...list, { id, type, message, duration }].slice(-MAX_TOASTS));
    return id;
  }, []);

  // Stable API object so consumers don't re-render when toasts change
  const api = useMemo(() => ({
    success: (m, o) => push('success', m, o),
    error: (m, o) => push('error', m, o),
    info: (m, o) => push('info', m, o),
    warning: (m, o) => push('warning', m, o),
    dismiss: remove,
  }), [push, remove]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-container">
        {toasts.map((t) => <Toast key={t.id} toast={t} onClose={remove} />)}
      </div>
    </ToastContext.Provider>
  );
}

function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return ctx;
}

/* ---------- demo: any component can fire toasts ---------- */
function Demo() {
  const toast = useToast();
  return (
    <div className="buttons">
      <button onClick={() => toast.success('Profile saved!')}>Success</button>
      <button onClick={() => toast.error('Something went wrong', { duration: 5000 })}>Error (5s)</button>
      <button onClick={() => toast.info('New message received')}>Info</button>
      <button onClick={() => toast.warning('Sticky – close me manually', { duration: Infinity })}>Sticky warning</button>
      <button onClick={() => { for (let i = 1; i <= 7; i++) toast.info(`Burst #${i}`); }}>Burst ×7</button>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <h1>Toast notifications</h1>
      <p className="muted">Hover a toast to pause it. Max {MAX_TOASTS} visible.</p>
      <Demo />
    </ToastProvider>
  );
}
