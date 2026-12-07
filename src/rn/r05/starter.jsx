import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const COUNTRIES = [
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  // TODO: add ~20 more
];

export default function App() {
  const [query, setQuery] = useState('');

  // TODO: derive the filtered list with useMemo (trimmed, case-insensitive)
  const results = COUNTRIES;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Countries</Text>
      <TextInput style={styles.search} value={query} onChangeText={setQuery} placeholder="Search countries" />
      {/* TODO: clear button, result count, highlight matches, empty state */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.code}
        renderItem={({ item }) => (
          <Text style={styles.row}>
            {item.flag} {item.name}
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  search: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, backgroundColor: '#fff', marginBottom: 12 },
  row: { paddingVertical: 12, fontSize: 16 },
});
