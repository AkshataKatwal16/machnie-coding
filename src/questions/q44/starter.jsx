import { createContext, useContext, useState } from 'react';

// TODO: ToastContext + ToastProvider (holds the list and renders the container)
// TODO: useToast() returning { success, error, info, warning }
// TODO: <Toast /> with auto-dismiss, close button and pause-on-hover

function Demo() {
  // const toast = useToast();
  return (
    <div>
      <button onClick={() => {}}>Success</button>
      <button onClick={() => {}}>Error</button>
      <button onClick={() => {}}>Info</button>
    </div>
  );
}

export default function App() {
  return (
    <div>
      <h1>Toast notifications</h1>
      <Demo />
    </div>
  );
}
