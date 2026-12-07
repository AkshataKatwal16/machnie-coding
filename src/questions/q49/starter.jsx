import { useState, useEffect, useRef } from 'react';

const CONTACTS = [
  { id: 'ana', name: 'Ana', avatar: '👩' },
  { id: 'bot', name: 'Support Bot', avatar: '🤖' },
];

export default function App() {
  const [activeId, setActiveId] = useState('ana');
  const [messages, setMessages] = useState({ ana: [], bot: [] });
  const [text, setText] = useState('');

  // TODO: send message (optimistic: 'sending' → 'sent')
  // TODO: simulated reply with "typing…" indicator (setTimeout)
  // TODO: auto-scroll, unread badges, Enter to send

  return (
    <div className="chat">
      <aside>
        {CONTACTS.map((c) => (
          <div key={c.id} onClick={() => setActiveId(c.id)}>{c.avatar} {c.name}</div>
        ))}
      </aside>
      <main>
        <div className="messages">
          {messages[activeId].map((m) => <div key={m.id}>{m.text}</div>)}
        </div>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" />
      </main>
    </div>
  );
}
