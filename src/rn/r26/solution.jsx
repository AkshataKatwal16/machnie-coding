import { useCallback, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const COUNTRIES = [
  { label: '🇮🇳 India', value: 'IN' },
  { label: '🇯🇵 Japan', value: 'JP' },
  { label: '🇺🇸 United States', value: 'US' },
  { label: '🇩🇪 Germany', value: 'DE' },
  { label: '🇧🇷 Brazil', value: 'BR' },
];
const CITIES = {
  IN: ['Bengaluru', 'Chennai', 'Delhi', 'Hyderabad', 'Kolkata', 'Mumbai', 'Pune', 'Jaipur', 'Ahmedabad', 'Kochi'],
  JP: ['Tokyo', 'Osaka', 'Kyoto', 'Sapporo', 'Fukuoka'],
  US: ['New York', 'San Francisco', 'Seattle', 'Austin', 'Chicago', 'Boston'],
  DE: ['Berlin', 'Munich', 'Hamburg', 'Cologne'],
  BR: ['São Paulo', 'Rio de Janeiro', 'Brasília'],
};

// ---------- Reusable, controlled Dropdown ----------
function Dropdown({ label, placeholder = 'Select…', options, value, onChange, searchable = false, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  // If value isn't among the options any more this is undefined → placeholder.
  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const close = () => {
    setOpen(false);
    setQuery(''); // next open starts fresh
  };

  const pick = useCallback(
    (v) => {
      onChange(v);
      setOpen(false);
      setQuery('');
    },
    [onChange]
  );

  const renderItem = useCallback(
    ({ item }) => {
      const isSelected = item.value === value;
      return (
        <Pressable
          onPress={() => pick(item.value)}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
          style={({ pressed }) => [styles.option, isSelected && styles.optionSelected, pressed && styles.optionPressed]}
        >
          <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{item.label}</Text>
          {isSelected && <Text style={styles.check}>✓</Text>}
        </Pressable>
      );
    },
    [value, pick]
  );

  return (
    <View>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <Pressable
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: open }}
        accessibilityLabel={`${label}: ${selected ? selected.label : placeholder}`}
        style={({ pressed }) => [styles.field, open && styles.fieldOpen, pressed && styles.optionPressed, disabled && styles.disabled]}
      >
        <Text style={selected ? styles.value : styles.placeholder} numberOfLines={1}>
          {selected ? selected.label : placeholder}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.overlay}>
          {/* Backdrop and card are siblings: taps on the card never reach the backdrop. */}
          <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close" />
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{label}</Text>
              <Pressable onPress={close} hitSlop={10}><Text style={styles.closeX}>✕</Text></Pressable>
            </View>
            {searchable && (
              <TextInput
                style={styles.search}
                placeholder="Search…"
                value={query}
                onChangeText={setQuery}
                autoFocus
                autoCorrect={false}
              />
            )}
            <FlatList
              data={filtered}
              keyExtractor={(o) => String(o.value)}
              renderItem={renderItem}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.empty}>No results for “{query}”</Text>}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ---------- Demo form ----------
export default function App() {
  const [country, setCountry] = useState(null);
  const [city, setCity] = useState(null);

  const cityOptions = useMemo(() => (country ? CITIES[country].map((c) => ({ label: c, value: c })) : []), [country]);

  const onCountryChange = (next) => {
    if (next !== country) setCity(null); // dependent field resets in the handler
    setCountry(next);
  };

  const countryLabel = COUNTRIES.find((c) => c.value === country)?.label;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shipping address</Text>
      <Dropdown label="Country" placeholder="Select a country" options={COUNTRIES} value={country} onChange={onCountryChange} />
      <Dropdown
        label="City"
        placeholder={country ? 'Select a city' : 'Choose a country first'}
        options={cityOptions}
        value={city}
        onChange={setCity}
        searchable
        disabled={!country}
      />
      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          {country && city ? `Delivering to ${city}, ${countryLabel}` : 'Pick a country and a city'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 18, backgroundColor: '#f8fafc' },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a' },
  label: { fontWeight: '600', color: '#334155', marginBottom: 6 },
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, backgroundColor: '#fff' },
  fieldOpen: { borderColor: '#4f46e5' },
  value: { flex: 1, fontSize: 16, color: '#0f172a' },
  placeholder: { flex: 1, fontSize: 16, color: '#94a3b8' },
  chevron: { fontSize: 16, color: '#64748b', marginLeft: 8 },
  disabled: { opacity: 0.45 },
  overlay: { flex: 1, justifyContent: 'center', padding: 24 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.45)' },
  card: { maxHeight: '70%', backgroundColor: '#fff', borderRadius: 18, paddingVertical: 12, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  closeX: { fontSize: 18, color: '#64748b' },
  search: { marginHorizontal: 16, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#f8fafc' },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  optionSelected: { backgroundColor: '#eef2ff' },
  optionPressed: { opacity: 0.7 },
  optionText: { fontSize: 16, color: '#1e293b' },
  optionTextSelected: { color: '#4338ca', fontWeight: '700' },
  check: { color: '#4f46e5', fontSize: 16, fontWeight: '800' },
  empty: { textAlign: 'center', color: '#94a3b8', padding: 20 },
  summary: { marginTop: 8, padding: 16, borderRadius: 14, backgroundColor: '#e0e7ff' },
  summaryText: { color: '#3730a3', fontWeight: '600' },
});
