import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const WORDS = ['Not rated', 'Terrible', 'Poor', 'Okay', 'Good', 'Excellent'];

// Controlled component: no internal rating state, the parent owns `value`.
function StarRating({ value, onChange, max = 5, size = 32, readOnly = false, showLabel = true }) {
  const current = Math.max(0, Math.min(max, Math.round(value || 0))); // clamp bad input
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  // Map onto the 5 words even when max is 10.
  const word = current === 0 ? WORDS[0] : WORDS[Math.ceil((current / max) * 5)];

  const renderStar = (star) => {
    const filled = star <= current;
    const glyph = (
      <Text style={[{ fontSize: size }, filled ? styles.filled : styles.empty]}>
        {filled ? '★' : '☆'}
      </Text>
    );
    if (readOnly) return <View key={star}>{glyph}</View>;
    return (
      <TouchableOpacity
        key={star}
        activeOpacity={0.6}
        hitSlop={4}
        onPress={() => onChange?.(star === current ? 0 : star)} // tap the selected star again = clear
        accessibilityRole="button"
        accessibilityLabel={`Rate ${star} of ${max}`}
        accessibilityState={{ selected: star === current }}
      >
        {glyph}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.ratingRow}>
      <View
        style={styles.stars}
        accessibilityRole={readOnly ? 'image' : undefined}
        accessibilityLabel={readOnly ? `Rated ${current} out of ${max}` : undefined}
      >
        {stars.map(renderStar)}
      </View>
      {showLabel && (
        <Text style={styles.label}>
          {current} / {max} · <Text style={current ? styles.word : styles.notRated}>{word}</Text>
        </Text>
      )}
    </View>
  );
}

function Card({ title, subtitle, children }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
      {children}
    </View>
  );
}

export default function App() {
  const [stay, setStay] = useState(0);
  const [food, setFood] = useState(7);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rate your stay</Text>

      <Card title="Overall" subtitle="Tap a star. Tap it again to clear.">
        <StarRating value={stay} onChange={setStay} />
      </Card>

      <Card title="Food (out of 10)">
        <StarRating value={food} onChange={setFood} max={10} size={24} />
      </Card>

      <Card title="Average guest rating" subtitle="Read-only">
        <StarRating value={4} readOnly size={22} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, backgroundColor: '#f8fafc', gap: 12 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827', marginBottom: 4 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#eef2f7' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  cardSubtitle: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  ratingRow: { marginTop: 10, gap: 6 },
  stars: { flexDirection: 'row', gap: 4 },
  filled: { color: '#f59e0b' },
  empty: { color: '#d1d5db' },
  label: { color: '#374151', fontSize: 14, fontWeight: '600' },
  word: { color: '#b45309' },
  notRated: { color: '#9ca3af', fontWeight: '400' },
});
