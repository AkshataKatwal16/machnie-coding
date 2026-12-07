import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

// TODO: createFakeSocket() – a tiny event emitter ({ on, emit, send, disconnect }) that uses timers to
//       emit 'status' (sent / delivered / read), 'typing' (true/false) and 'message' events.

const SEED = [
  { id: 'm2', text: 'Are we still on for tomorrow?', fromMe: false, createdAt: Date.now() - 60 * 60 * 1000 },
  { id: 'm1', text: 'Hey! 👋', fromMe: false, createdAt: Date.now() - 26 * 60 * 60 * 1000 },
];

export default function App() {
  const [messages, setMessages] = useState(SEED); // newest first (for an inverted list)
  const [text, setText] = useState('');

  // TODO: connect to the fake socket in an effect, subscribe to events, clean up on unmount
  // TODO: send(): trim, prepend a { status: 'sending' } message, tell the socket
  // TODO: date separators between days, status ticks, memoized bubble component

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <Text style={styles.name}>Priya</Text>
        <Text style={styles.sub}>online</Text>
      </View>
      <FlatList
        inverted
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.text}</Text>}
      />
      <View style={styles.inputBar}>
        <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Message" />
        <Pressable style={styles.send}>
          <Text style={styles.sendText}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#efeae2' },
  header: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#075e54' },
  name: { color: '#fff', fontSize: 17, fontWeight: '700' },
  sub: { color: '#d1fae5', fontSize: 12 },
  inputBar: { flexDirection: 'row', padding: 8, gap: 8 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  send: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#00a884', alignItems: 'center', justifyContent: 'center' },
  sendText: { color: '#fff', fontSize: 18 },
});
