import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const BOT_REPLIES = [
  'Interesting! Tell me more.',
  'Got it 👍',
  'Haha, good one.',
  'Let me think about that…',
  'That makes sense.',
  'Could you explain a bit more?',
];

// Counter + timestamp: unique even when two messages are created in the same millisecond.
let seq = 0;
const makeId = () => `${Date.now()}-${seq++}`;
const formatTime = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function botReplyFor(text) {
  if (/\b(hi|hello|hey)\b/i.test(text)) return 'Hey there! 👋 How can I help?';
  if (text.endsWith('?')) return 'Good question! I am just a demo bot, though.';
  return BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];
}

const Bubble = ({ message }) => {
  const mine = message.from === 'me';
  return (
    <View style={[styles.bubbleRow, mine ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <Text style={[styles.msgText, mine && styles.mineText]}>{message.text}</Text>
        <Text style={[styles.time, mine && styles.mineTime]}>{formatTime(message.createdAt)}</Text>
      </View>
    </View>
  );
};

export default function App() {
  // Newest first, because the list is inverted (index 0 renders at the bottom).
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [pending, setPending] = useState(0); // number of bot replies still "typing"
  const timers = useRef(new Set());

  // Clear every pending reply timer on unmount.
  useEffect(() => {
    const set = timers.current;
    return () => {
      set.forEach(clearTimeout);
      set.clear();
    };
  }, []);

  const addMessage = (from, body) =>
    setMessages((m) => [{ id: makeId(), from, text: body, createdAt: Date.now() }, ...m]);

  const canSend = text.trim().length > 0;

  const send = useCallback(() => {
    const body = text.trim();
    if (!body) return;
    addMessage('me', body);
    setText('');

    // Simulated server: bot "types" for a moment, then replies.
    setPending((p) => p + 1);
    const id = setTimeout(() => {
      timers.current.delete(id);
      addMessage('bot', botReplyFor(body));
      setPending((p) => p - 1);
    }, 1000 + Math.random() * 600);
    timers.current.add(id);
  }, [text]);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 20 }}>🤖</Text>
        </View>
        <View>
          <Text style={styles.title}>ChatBot</Text>
          <Text style={styles.subtitle}>{pending > 0 ? 'typing…' : 'online'}</Text>
        </View>
      </View>

      <FlatList
        inverted
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <Bubble message={item} />}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        // With inverted, the header renders at the bottom: right above the input bar.
        ListHeaderComponent={
          pending > 0 ? (
            <View style={[styles.bubbleRow, styles.rowLeft]}>
              <View style={[styles.bubble, styles.theirs]}>
                <Text style={styles.typing}>Bot is typing…</Text>
              </View>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Say hi to start the conversation</Text>
          </View>
        }
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Message"
          placeholderTextColor="#9ca3af"
          multiline
          maxLength={1000}
          onKeyPress={(e) => {
            // Web: Enter sends, Shift+Enter adds a new line.
            if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) {
              e.preventDefault?.();
              send();
            }
          }}
        />
        <Pressable
          style={({ pressed }) => [styles.send, !canSend && styles.sendDisabled, pressed && canSend && { opacity: 0.75 }]}
          onPress={send}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSend }}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 10,
    borderBottomWidth: 1, borderColor: '#e5e7eb',
  },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 12, color: '#10b981' },
  list: { flex: 1 },
  listContent: { padding: 12, gap: 6, flexGrow: 1 },
  bubbleRow: { flexDirection: 'row' },
  rowRight: { justifyContent: 'flex-end' },
  rowLeft: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '75%', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16 },
  mine: { backgroundColor: '#4f46e5', borderBottomRightRadius: 4 },
  theirs: { backgroundColor: '#e5e7eb', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 15, color: '#111827', lineHeight: 20 },
  mineText: { color: '#fff' },
  time: { fontSize: 10, color: '#6b7280', marginTop: 4, alignSelf: 'flex-end' },
  mineTime: { color: '#c7d2fe' },
  typing: { color: '#6b7280', fontStyle: 'italic' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyIcon: { fontSize: 44 },
  emptyText: { color: '#6b7280' },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10,
    borderTopWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff',
  },
  input: {
    flex: 1, maxHeight: 100, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 9, fontSize: 15, backgroundColor: '#f9fafb',
  },
  send: { backgroundColor: '#4f46e5', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10 },
  sendDisabled: { backgroundColor: '#a5b4fc' },
  sendText: { color: '#fff', fontWeight: '700' },
});
