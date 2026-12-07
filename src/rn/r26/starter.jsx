import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const COUNTRIES = [
  { label: 'India', value: 'IN' },
  { label: 'Japan', value: 'JP' },
  { label: 'United States', value: 'US' },
];

function Dropdown({ label, placeholder, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  // TODO: show the selected label or the placeholder, disabled state
  // TODO: Modal with search, FlatList of options, ✓ on the selected one, backdrop closes
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.field} onPress={() => setOpen(true)}>
        <Text>{placeholder}</Text>
      </Pressable>
      <Modal visible={open} transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <FlatList data={options} keyExtractor={(o) => o.value} renderItem={({ item }) => <Text>{item.label}</Text>} />
        </View>
      </Modal>
    </View>
  );
}

export default function App() {
  const [country, setCountry] = useState(null);
  // TODO: city dropdown whose options depend on the country (and reset when it changes)
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shipping address</Text>
      <Dropdown label="Country" placeholder="Select a country" options={COUNTRIES} value={country} onChange={setCountry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800' },
  label: { fontWeight: '600', marginBottom: 6 },
  field: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, padding: 14, backgroundColor: '#fff' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
});
