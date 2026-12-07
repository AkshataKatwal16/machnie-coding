import { createContext, useContext, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
// import { useColorScheme } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

const light = { background: '#f8fafc', card: '#ffffff', text: '#0f172a', primary: '#4f46e5' };
const dark = { background: '#0b1120', card: '#111827', text: '#f1f5f9', primary: '#818cf8' };

const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  const [mode, setMode] = useState('system'); // 'light' | 'dark' | 'system'
  // TODO: resolve 'system' with useColorScheme(), persist / restore mode with AsyncStorage
  const theme = mode === 'dark' ? dark : light;
  return <ThemeContext.Provider value={{ theme, mode, setMode }}>{children}</ThemeContext.Provider>;
}

const useTheme = () => useContext(ThemeContext);

function SettingsScreen() {
  const { theme, mode, setMode } = useTheme();
  // TODO: styles from theme with useMemo, segmented control, sample cards
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Appearance ({mode})</Text>
      {['light', 'dark', 'system'].map((m) => (
        <Pressable key={m} onPress={() => setMode(m)}>
          <Text style={{ color: theme.primary }}>{m}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsScreen />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 20, gap: 12 },
  title: { fontSize: 26, fontWeight: '800' },
});
