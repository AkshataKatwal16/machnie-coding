import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const REPLIES = ['Sounds good 👍', 'Haha, true 😄', 'Let me check and get back to you', 'On my way!', 'Sure, 7pm works'];
const STATUS_ORDER = { sending: 0, sent: 1, delivered: 2, read: 3 };

// ---------- Fake socket: a tiny event emitter whose "server" is a bunch of timers ----------
function createFakeSocket() {
  const listeners = new Map(); // event -> Set<callback>
  const timers = new Set();
  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
    timers.add(t);
  };
  const emit = (event, payload) => listeners.get(event)?.forEach((cb) => cb(payload));
  const incoming = (text) => emit('message', { id: `in-${Date.now()}`, text, fromMe: false, createdAt: Date.now() });

  // Out of the blue the contact sends something now and then.
  const interval = setInterval(() => incoming('Did you see the match last night? ⚽'), 45000);

  return {
    on(event, cb) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(cb);
      return () => listeners.get(event)?.delete(cb); // unsubscribe
    },
    send(msg) {
      later(() => emit('status', { id: msg.id, status: 'sent' }), 300);
      later(() => emit('status', { id: msg.id, status: 'delivered' }), 900);
      later(() => emit('status', { id: msg.id, status: 'read' }), 1700);
      later(() => emit('typing', true), 2000);
      later(() => {
        emit('typing', false);
        incoming(REPLIES[Math.floor(Math.random() * REPLIES.length)]);
      }, 3800);
    },
    disconnect() {
      timers.forEach(clearTimeout);
      timers.clear();
      clearInterval(interval);
      listeners.clear();
    },
  };
}

// ---------- helpers ----------
const dayKey = (ts) => new Date(ts).toDateString();
function dayLabel(ts) {
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (dayKey(ts) === today.toDateString()) return 'Today';
  if (dayKey(ts) === yesterday.toDateString()) return 'Yesterday';
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
const timeOf = (ts) => {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// ---------- Memoized rows: only the bubble whose props changed re-renders ----------
const StatusTicks = ({ status }) => {
  if (status === 'sending') return <Text style={styles.tick}>🕓</Text>;
  if (status === 'sent') return <Text style={styles.tick}>✓</Text>;
  return <Text style={[styles.tick, status === 'read' && styles.tickRead]}>✓✓</Text>;
};

const MessageBubble = memo(function MessageBubble({ text, fromMe, createdAt, status }) {
  return (
    <View style={[styles.bubble, fromMe ? styles.mine : styles.theirs]}>
      <Text style={styles.msgText}>{text}</Text>
      <View style={styles.meta}>
        <Text style={styles.time}>{timeOf(createdAt)}</Text>
        {fromMe && <StatusTicks status={status} />}
      </View>
    </View>
  );
});

const DateSeparator = memo(function DateSeparator({ label }) {
  return (
    <View style={styles.sepWrap}>
      <Text style={styles.sep}>{label}</Text>
    </View>
  );
});

const now = Date.now();
const SEED = [
  { id: 'm3', text: 'Are we still on for tomorrow?', fromMe: false, createdAt: now - 5 * 60 * 1000 },
  { id: 'm2', text: 'Yes! See you there 🙌', fromMe: true, status: 'read', createdAt: now - 25 * 60 * 60 * 1000 },
  { id: 'm1', text: 'Hey! 👋 Dinner on Friday?', fromMe: false, createdAt: now - 26 * 60 * 60 * 1000 },
];

export default function App() {
  const [messages, setMessages] = useState(SEED); // newest first – the list is inverted
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = createFakeSocket();
    socketRef.current = socket;
    const offMessage = socket.on('message', (msg) => setMessages((prev) => [msg, ...prev]));
    const offTyping = socket.on('typing', setTyping);
    const offStatus = socket.on('status', ({ id, status }) =>
      setMessages((prev) =>
        prev.map((m) =>
          // Only touch the target message, and never move a status backwards.
          m.id === id && STATUS_ORDER[status] > STATUS_ORDER[m.status] ? { ...m, status } : m
        )
      )
    );
    return () => {
      offMessage();
      offTyping();
      offStatus();
      socket.disconnect(); // clears every pending timer → no setState after unmount
      socketRef.current = null;
    };
  }, []);

  const send = () => {
    const body = text.trim();
    if (!body) return;
    const msg = { id: `me-${Date.now()}`, text: body, fromMe: true, status: 'sending', createdAt: Date.now() };
    setMessages((prev) => [msg, ...prev]);
    setText('');
    socketRef.current?.send(msg);
  };

  // Derive rows: in newest-first order a separator goes *after* the last (oldest) message of each day.
  const rows = useMemo(() => {
    const out = [];
    messages.forEach((m, i) => {
      out.push({ type: 'msg', key: m.id, ...m });
      const older = messages[i + 1];
      if (!older || dayKey(older.createdAt) !== dayKey(m.createdAt)) {
        out.push({ type: 'sep', key: `sep-${dayKey(m.createdAt)}`, label: dayLabel(m.createdAt) });
      }
    });
    return out;
  }, [messages]);

  const renderItem = useCallback(
    ({ item }) =>
      item.type === 'sep' ? (
        <DateSeparator label={item.label} />
      ) : (
        <MessageBubble text={item.text} fromMe={item.fromMe} createdAt={item.createdAt} status={item.status} />
      ),
    []
  );

  const canSend = text.trim().length > 0;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>P</Text>
        </View>
        <View>
          <Text style={styles.name}>Priya</Text>
          <Text style={styles.sub}>{typing ? 'typing…' : 'online'}</Text>
        </View>
      </View>

      <FlatList
        inverted
        data={rows}
        keyExtractor={(r) => r.key}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Message"
          multiline
          onSubmitEditing={send}
        />
        <Pressable
          onPress={send}
          disabled={!canSend}
          accessibilityLabel="Send message"
          style={({ pressed }) => [styles.send, !canSend && styles.sendDisabled, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.sendText}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#efeae2' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#075e54' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#25d366', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  name: { color: '#fff', fontSize: 17, fontWeight: '700' },
  sub: { color: '#d1fae5', fontSize: 12 },
  list: { paddingHorizontal: 10, paddingVertical: 8 },
  bubble: { maxWidth: '80%', paddingHorizontal: 10, paddingTop: 6, paddingBottom: 4, borderRadius: 10, marginVertical: 3 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#d9fdd3', borderTopRightRadius: 2 },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#fff', borderTopLeftRadius: 2 },
  msgText: { fontSize: 15, color: '#111b21' },
  meta: { flexDirection: 'row', alignSelf: 'flex-end', alignItems: 'center', gap: 4, marginTop: 2 },
  time: { fontSize: 11, color: '#667781' },
  tick: { fontSize: 11, color: '#667781', fontWeight: '700' },
  tickRead: { color: '#53bdeb' },
  sepWrap: { alignItems: 'center', marginVertical: 8 },
  sep: { backgroundColor: '#ffffffcc', color: '#54656f', fontSize: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: 8, gap: 8 },
  input: { flex: 1, maxHeight: 110, backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#00a884', alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { backgroundColor: '#9ca3af' },
  sendText: { color: '#fff', fontSize: 18 },
});
