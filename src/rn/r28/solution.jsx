import { useCallback, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const SKILLS = [
  'React', 'React Native', 'TypeScript', 'JavaScript', 'Redux', 'Zustand', 'GraphQL', 'REST', 'Node.js', 'Express',
  'Jest', 'Detox', 'Swift', 'Kotlin', 'Expo', 'Firebase', 'SQL', 'MongoDB', 'Figma', 'CI/CD',
].map((s) => ({ label: s, value: s }));

const MAX_CHIPS = 3;

// ---------- Reusable MultiSelect ----------
function MultiSelect({ label, options, value, onChange, max = Infinity, placeholder = 'Select…' }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => new Set());
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');

  const labelOf = useMemo(() => new Map(options.map((o) => [o.value, o.label])), [options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((o) => draft.has(o.value));

  const openModal = () => {
    setDraft(new Set(value)); // the draft starts from the applied value every time
    setQuery('');
    setNotice('');
    setOpen(true);
  };
  const cancel = () => setOpen(false); // draft is simply thrown away
  const done = () => {
    onChange(options.filter((o) => draft.has(o.value)).map((o) => o.value)); // keep option order
    setOpen(false);
  };

  // Updaters stay pure: read the current draft, compute the next Set, then set state + notice.
  const toggle = useCallback(
    (v) => {
      if (draft.has(v)) {
        const next = new Set(draft); // never mutate state
        next.delete(v);
        setDraft(next);
        setNotice('');
      } else if (draft.size >= max) {
        setNotice(`You can pick up to ${max}.`);
      } else {
        setDraft(new Set(draft).add(v));
        setNotice('');
      }
    },
    [draft, max]
  );

  const toggleAll = () => {
    const next = new Set(draft);
    if (allFilteredSelected) {
      filtered.forEach((o) => next.delete(o.value)); // only the visible (filtered) items
      setNotice('');
    } else {
      const toAdd = filtered.filter((o) => !next.has(o.value));
      const room = Math.max(0, max - next.size);
      toAdd.slice(0, room).forEach((o) => next.add(o.value));
      setNotice(toAdd.length > room ? `Limit of ${max} reached – not everything was selected.` : '');
    }
    setDraft(next);
  };

  const clear = () => {
    setDraft(new Set());
    setNotice('');
  };

  const remove = (v) => onChange(value.filter((x) => x !== v));

  const renderItem = useCallback(
    ({ item }) => {
      const checked = draft.has(item.value);
      const blocked = !checked && draft.size >= max;
      return (
        <Pressable
          onPress={() => toggle(item.value)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: '#f1f5f9' }]}
        >
          <View style={[styles.box, checked && styles.boxChecked, blocked && { opacity: 0.4 }]}>
            {checked && <Text style={styles.tick}>✓</Text>}
          </View>
          <Text style={[styles.rowText, blocked && { color: '#94a3b8' }]}>{item.label}</Text>
        </Pressable>
      );
    },
    [draft, max, toggle]
  );

  const visible = value.slice(0, MAX_CHIPS);
  const overflow = value.length - visible.length;

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.field} onPress={openModal} accessibilityRole="button" accessibilityLabel={`${label}, ${value.length} selected`}>
        <View style={styles.chips}>
          {value.length === 0 && <Text style={styles.placeholder}>{placeholder}</Text>}
          {visible.map((v) => (
            <View key={v} style={styles.chip}>
              <Text style={styles.chipText}>{labelOf.get(v) ?? v}</Text>
              <Pressable onPress={() => remove(v)} hitSlop={8} accessibilityLabel={`Remove ${labelOf.get(v) ?? v}`}>
                <Text style={styles.chipX}>×</Text>
              </Pressable>
            </View>
          ))}
          {overflow > 0 && (
            <View style={[styles.chip, styles.moreChip]}>
              <Text style={styles.moreText}>+{overflow} more</Text>
            </View>
          )}
        </View>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={cancel}>
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={cancel} />
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{label}</Text>
              <Text style={styles.counter}>{draft.size}{max !== Infinity ? ` / ${max}` : ''} selected</Text>
            </View>
            <TextInput style={styles.search} placeholder="Search…" value={query} onChangeText={setQuery} autoCorrect={false} />
            <View style={styles.actions}>
              <Pressable onPress={toggleAll} disabled={filtered.length === 0}>
                <Text style={styles.action}>{allFilteredSelected ? 'Deselect all' : query ? 'Select all results' : 'Select all'}</Text>
              </Pressable>
              <Pressable onPress={clear} disabled={draft.size === 0}>
                <Text style={[styles.action, draft.size === 0 && { opacity: 0.4 }]}>Clear</Text>
              </Pressable>
            </View>
            {!!notice && <Text style={styles.notice}>{notice}</Text>}
            <FlatList
              data={filtered}
              keyExtractor={(o) => String(o.value)}
              renderItem={renderItem}
              extraData={draft}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.empty}>No matches</Text>}
              style={{ flexGrow: 0 }}
            />
            <View style={styles.footer}>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={cancel}><Text style={styles.btnGhostText}>Cancel</Text></Pressable>
              <Pressable style={[styles.btn, styles.btnPrimary]} onPress={done}><Text style={styles.btnPrimaryText}>Done</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ---------- Demo ----------
export default function App() {
  const [skills, setSkills] = useState(['React Native', 'TypeScript']);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your profile</Text>
      <MultiSelect label="Skills (max 5)" options={SKILLS} value={skills} onChange={setSkills} max={5} placeholder="Pick your skills" />
      <Text style={styles.muted}>Applied value: {skills.length ? JSON.stringify(skills) : '[]'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a' },
  muted: { color: '#64748b', fontSize: 13 },
  label: { fontWeight: '600', color: '#334155', marginBottom: 6 },
  field: { flexDirection: 'row', alignItems: 'center', minHeight: 52, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: '#fff' },
  chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  placeholder: { color: '#94a3b8', fontSize: 16, paddingHorizontal: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#eef2ff', borderRadius: 999, paddingLeft: 10, paddingRight: 8, paddingVertical: 5 },
  chipText: { color: '#3730a3', fontWeight: '600', fontSize: 13 },
  chipX: { color: '#6366f1', fontSize: 16, fontWeight: '700', lineHeight: 16 },
  moreChip: { backgroundColor: '#e2e8f0', paddingRight: 10 },
  moreText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  chevron: { color: '#64748b', fontSize: 16, marginLeft: 6 },
  overlay: { flex: 1, justifyContent: 'center', padding: 20 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.45)' },
  card: { maxHeight: '80%', backgroundColor: '#fff', borderRadius: 18, paddingTop: 16, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 16 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  counter: { color: '#4f46e5', fontWeight: '600' },
  search: { margin: 16, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#f8fafc' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 6 },
  action: { color: '#4f46e5', fontWeight: '700' },
  notice: { marginHorizontal: 16, marginBottom: 6, color: '#b45309', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#94a3b8', alignItems: 'center', justifyContent: 'center' },
  boxChecked: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  tick: { color: '#fff', fontSize: 13, fontWeight: '800' },
  rowText: { fontSize: 16, color: '#1e293b' },
  empty: { textAlign: 'center', color: '#94a3b8', padding: 20 },
  footer: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1, borderColor: '#f1f5f9' },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  btnGhost: { backgroundColor: '#f1f5f9' },
  btnGhostText: { color: '#334155', fontWeight: '700' },
  btnPrimary: { backgroundColor: '#4f46e5' },
  btnPrimaryText: { color: '#fff', fontWeight: '700' },
});
