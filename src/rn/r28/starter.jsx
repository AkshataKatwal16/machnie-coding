import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const SKILLS = ['React', 'React Native', 'TypeScript', 'Redux', 'GraphQL', 'Node.js', 'Jest', 'Swift', 'Kotlin', 'Expo'].map((s) => ({ label: s, value: s }));

function MultiSelect({ label, options, value, onChange, max = 5 }) {
  const [open, setOpen] = useState(false);
  // TODO: draft selection as a Set (copied from value when opening)
  // TODO: chips with × and "+N more", search, checkboxes, Select all / Clear, max limit, Done / Cancel
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.field} onPress={() => setOpen(true)}>
        <Text>{value.length ? value.join(', ') : 'Select…'}</Text>
      </Pressable>
      <Modal visible={open} transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <FlatList data={options} keyExtractor={(o) => o.value} renderItem={({ item }) => <Text>{item.label}</Text>} />
            <Pressable onPress={() => setOpen(false)}><Text>Done</Text></Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function App() {
  const [skills, setSkills] = useState([]);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your skills</Text>
      <MultiSelect label="Skills" options={SKILLS} value={skills} onChange={setSkills} max={5} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800' },
  label: { fontWeight: '600', marginBottom: 6 },
  field: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, padding: 14, backgroundColor: '#fff' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, maxHeight: '70%' },
});
