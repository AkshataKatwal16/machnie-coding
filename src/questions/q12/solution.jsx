import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

function Modal({ isOpen, onClose, title, children, footer }) {
  // Escape to close + lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    // Only close when the click is on the backdrop itself, not inside the dialog
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header>
          <h2 id="modal-title">{title}</h2>
          <button className="close" onClick={onClose} aria-label="Close">✕</button>
        </header>
        <div className="body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState('');

  const close = () => setIsOpen(false);
  const confirm = () => {
    setResult('Confirmed ✅');
    close();
  };

  return (
    <div>
      <h1>Modal / Popup</h1>
      <button onClick={() => setIsOpen(true)}>Open modal</button>
      {result && <p>{result}</p>}

      <Modal
        isOpen={isOpen}
        onClose={close}
        title="Delete item?"
        footer={
          <>
            <button className="secondary" onClick={close}>Cancel</button>
            <button className="danger" onClick={confirm}>Delete</button>
          </>
        }
      >
        <p>This action cannot be undone. Click outside or press Esc to cancel.</p>
      </Modal>
    </div>
  );
}
