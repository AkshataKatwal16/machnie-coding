import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

const FAQS = [
  { id: 'q1', q: 'What is React Native?', a: 'A framework for building native iOS and Android apps with React and JavaScript.' },
  { id: 'q2', q: 'Does it run on the web?', a: 'Yes. react-native-web maps core components like View and Text to DOM elements.' },
  { id: 'q3', q: 'What is a FlatList?', a: 'A virtualised list: it only renders the rows near the viewport, so long lists stay fast.' },
  { id: 'q4', q: 'How do I style components?', a: 'With StyleSheet.create and flexbox. There is no CSS; styles are plain objects.' },
  { id: 'q5', q: 'Why not use LayoutAnimation here?', a: 'It is a no-op on web, so this demo uses the Animated API, which works everywhere.' },
];

function AccordionItem({ item, expanded, onToggle }) {
  // 0 = closed, 1 = open. Drives both the chevron rotation and the answer fade-in.
  const progress = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, { toValue: expanded ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [expanded, progress]);

  const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <View style={[styles.item, expanded && styles.itemOpen]}>
      <Pressable
        onPress={() => onToggle(item.id)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <Text style={styles.question}>{item.q}</Text>
        <Animated.Text style={[styles.chevron, { transform: [{ rotate }] }]}>▾</Animated.Text>
      </Pressable>
      {expanded && (
        <Animated.View style={[styles.body, { opacity: progress }]}>
          <Text style={styles.answer}>{item.a}</Text>
        </Animated.View>
      )}
    </View>
  );
}

export default function App() {
  const [multiple, setMultiple] = useState(false);
  const [openIds, setOpenIds] = useState(() => new Set(['q1']));

  const toggle = (id) =>
    setOpenIds((prev) => {
      if (!multiple) return prev.has(id) ? new Set() : new Set([id]);
      const next = new Set(prev); // never mutate state in place
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const changeMode = (isMultiple) => {
    setMultiple(isMultiple);
    // Going back to single mode: keep only the first open item.
    if (!isMultiple) setOpenIds((prev) => new Set([...prev].slice(0, 1)));
  };

  const allOpen = openIds.size === FAQS.length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>FAQ</Text>
      <Text style={styles.subtitle}>{openIds.size} of {FAQS.length} open</Text>

      <View style={styles.toolbar}>
        <View style={styles.modeRow}>
          <Switch
            value={multiple}
            onValueChange={changeMode}
            trackColor={{ true: '#a5b4fc', false: '#d1d5db' }}
            thumbColor={multiple ? '#4f46e5' : '#f9fafb'}
            accessibilityLabel="Allow multiple open"
          />
          <Text style={styles.modeLabel}>Allow multiple open</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            onPress={() => setOpenIds(new Set(FAQS.map((f) => f.id)))}
            disabled={!multiple || allOpen}
            style={[styles.chip, (!multiple || allOpen) && styles.disabled]}
          >
            <Text style={styles.chipText}>Expand all</Text>
          </Pressable>
          <Pressable
            onPress={() => setOpenIds(new Set())}
            disabled={openIds.size === 0}
            style={[styles.chip, openIds.size === 0 && styles.disabled]}
          >
            <Text style={styles.chipText}>Collapse all</Text>
          </Pressable>
        </View>
      </View>

      {FAQS.map((item) => (
        <AccordionItem key={item.id} item={item} expanded={openIds.has(item.id)} onToggle={toggle} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  container: { paddingTop: 48, paddingHorizontal: 16, paddingBottom: 32 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  subtitle: { color: '#6b7280', marginTop: 2, marginBottom: 16 },
  toolbar: { gap: 12, marginBottom: 16 },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  modeLabel: { fontSize: 15, color: '#374151' },
  actions: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#e0e7ff' },
  chipText: { color: '#3730a3', fontWeight: '600', fontSize: 13 },
  disabled: { opacity: 0.4 },
  item: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eef2f7',
    overflow: 'hidden',
  },
  itemOpen: { borderColor: '#c7d2fe' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  pressed: { backgroundColor: '#f8fafc' },
  question: { flex: 1, fontSize: 16, fontWeight: '600', color: '#111827' },
  chevron: { fontSize: 18, color: '#4f46e5' },
  body: { paddingHorizontal: 16, paddingBottom: 16 },
  answer: { color: '#4b5563', lineHeight: 21 },
});
