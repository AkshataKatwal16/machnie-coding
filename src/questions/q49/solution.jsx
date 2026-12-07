import { useState, useEffect, useRef } from 'react';

const CONTACTS = [
  { id: 'ana', name: 'Ana', avatar: '👩' },
  { id: 'raj', name: 'Raj', avatar: '👨‍💻' },
  { id: 'bot', name: 'Support Bot', avatar: '🤖' },
];

const REPLIES = [
  'Sounds good! 👍', 'Haha, totally 😄', 'Can you tell me more?', 'Let me check and get back to you.',
  'Interesting…', 'Sure, let’s do it!', 'On it 🚀',
];

let uid = 0;
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const makeMsg = (from, text, status = 'sent') => ({ id: ++uid, from, text, time: now(), status });

/* ---------- fake "server" ---------- */
const fakeSend = () =>
  new Promise((resolve, reject) =>
    setTimeout(() => (Math.random() < 0.15 ? reject(new Error('Network error')) : resolve()), 400 + Math.random() * 400)
  );

export default function App() {
  const [activeId, setActiveId] = useState('ana');
  const [messages, setMessages] = useState({
    ana: [makeMsg('ana', 'Hey! Are we still on for the interview prep? 📚')],
    raj: [makeMsg('raj', 'Did you finish the Kanban board question?')],
    bot: [makeMsg('bot', 'Hi! I am the support bot. Ask me anything.')],
  });
  const [unread, setUnread] = useState({ ana: 1, raj: 1, bot: 0 });
  const [typing, setTyping] = useState({}); // { [contactId]: true }
  const [text, setText] = useState('');

  const activeRef = useRef(activeId); // latest active id for use inside timers
  const timers = useRef([]);
  const bottomRef = useRef(null);

  useEffect(() => { activeRef.current = activeId; }, [activeId]);

  // Clear every pending timer on unmount
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Auto-scroll on new messages / typing / conversation switch
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, activeId]);

  const openChat = (id) => {
    setActiveId(id);
    setUnread((u) => ({ ...u, [id]: 0 }));
  };

  const patchMessage = (chatId, msgId, patch) =>
    setMessages((all) => ({
      ...all,
      [chatId]: all[chatId].map((m) => (m.id === msgId ? { ...m, ...patch } : m)),
    }));

  const simulateReply = (chatId) => {
    const t1 = setTimeout(() => {
      setTyping((t) => ({ ...t, [chatId]: true }));
      const t2 = setTimeout(() => {
        setTyping((t) => ({ ...t, [chatId]: false }));
        const reply = makeMsg(chatId, REPLIES[Math.floor(Math.random() * REPLIES.length)]);
        setMessages((all) => ({ ...all, [chatId]: [...all[chatId], reply] }));
        // Real-time update for a chat that's not open → unread badge
        if (activeRef.current !== chatId) setUnread((u) => ({ ...u, [chatId]: (u[chatId] || 0) + 1 }));
      }, 1200 + Math.random() * 1000);
      timers.current.push(t2);
    }, 500);
    timers.current.push(t1);
  };

  const deliver = async (chatId, msg) => {
    patchMessage(chatId, msg.id, { status: 'sending' });
    try {
      await fakeSend();
      patchMessage(chatId, msg.id, { status: 'sent' });
      simulateReply(chatId);
    } catch {
      patchMessage(chatId, msg.id, { status: 'failed' });
    }
  };

  const send = () => {
    const body = text.trim();
    if (!body) return;
    const msg = makeMsg('me', body, 'sending');
    setMessages((all) => ({ ...all, [activeId]: [...all[activeId], msg] })); // optimistic
    setText('');
    deliver(activeId, msg);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const contact = CONTACTS.find((c) => c.id === activeId);
  const list = messages[activeId];

  return (
    <div className="chat">
      <aside className="sidebar">
        {CONTACTS.map((c) => {
          const last = messages[c.id].at(-1);
          return (
            <button key={c.id} className={`contact ${c.id === activeId ? 'active' : ''}`} onClick={() => openChat(c.id)}>
              <span className="avatar">{c.avatar}</span>
              <span className="meta">
                <strong>{c.name}</strong>
                <small>{typing[c.id] ? 'typing…' : last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : ''}</small>
              </span>
              {unread[c.id] > 0 && <span className="badge">{unread[c.id]}</span>}
            </button>
          );
        })}
      </aside>

      <section className="conversation">
        <header>{contact.avatar} <strong>{contact.name}</strong></header>

        <div className="messages">
          {list.map((m) => (
            <div key={m.id} className={`bubble ${m.from === 'me' ? 'me' : 'them'} ${m.status}`}>
              <p>{m.text}</p>
              <span className="time">
                {m.time}
                {m.from === 'me' && (m.status === 'sending' ? ' ⏳' : m.status === 'sent' ? ' ✓' : '')}
              </span>
              {m.status === 'failed' && (
                <button className="retry" onClick={() => deliver(activeId, m)}>Failed – retry ↻</button>
              )}
            </div>
          ))}
          {typing[activeId] && (
            <div className="bubble them typing"><span /><span /><span /></div>
          )}
          <div ref={bottomRef} />
        </div>

        <footer>
          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
          />
          <button onClick={send} disabled={!text.trim()}>Send</button>
        </footer>
      </section>
    </div>
  );
}
