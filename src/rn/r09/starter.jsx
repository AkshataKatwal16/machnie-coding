import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// TODO: StarRating({ value, onChange, max = 5, size = 32, readOnly = false })
//   render ★ / ☆ with TouchableOpacity, tapping the selected star clears it, show "3 / 5"

export default function App() {
  const [rating, setRating] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rate your stay</Text>
      {/* TODO: <StarRating value={rating} onChange={setRating} /> */}
      <Text>Current rating: {rating}</Text>
      {/* TODO: a 10-star variant and a read-only average */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16 },
});
