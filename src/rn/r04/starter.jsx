import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function App() {
  const [password, setPassword] = useState('');
  // TODO: visible state

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Password</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter a password"
          // TODO: secureTextEntry driven by state, autoCapitalize / autoCorrect off
        />
        {/* TODO: eye toggle button with an accessibilityLabel */}
      </View>

      {/* TODO (optional): strength meter + rules checklist */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, backgroundColor: '#fff' },
  input: { flex: 1, padding: 12, fontSize: 16 },
});
