import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'settings.themeMode';
const MODES = ['light', 'dark', 'system'];

// ---------- Theme tokens ----------
const base = { spacing: (n) => n * 4, radius: { sm: 8, md: 12, lg: 18 } };
const THEMES = {
  light: {
    ...base,
    dark: false,
    colors: {
      background: '#f1f5f9', card: '#ffffff', text: '#0f172a', muted: '#64748b',
      border: '#e2e8f0', primary: '#4f46e5', onPrimary: '#ffffff', segment: '#e2e8f0', accent: '#eef2ff',
    },
  },
  dark: {
    ...base,
    dark: true,
    colors: {
      background: '#0b1120', card: '#151e31', text: '#f1f5f9', muted: '#94a3b8',
      border: '#25324a', primary: '#818cf8', onPrimary: '#0b1120', segment: '#1e293b', accent: '#1e2547',
    },
  },
};

// ---------- Context ----------
const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null – re-renders when the device setting changes
  const [mode, setModeState] = useState('system');
  const [ready, setReady] = useState(false);

  // Restore the saved choice once; garbage / missing → 'system'.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => { if (!cancelled && MODES.includes(saved)) setModeState(saved); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, []);

  const setMode = useCallback((next) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const resolved = mode === 'system' ? systemScheme ?? 'light' : mode;
  const theme = THEMES[resolved];

  // Memoized so consumers only re-render when the theme or mode actually changes.
  const value = useMemo(() => ({ theme, mode, setMode, isDark: theme.dark, systemScheme }), [theme, mode, setMode, systemScheme]);

  if (!ready) {
    // Neutral screen while reading storage → no flash of the wrong theme.
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: THEMES[systemScheme ?? 'light'].colors.background }}>
        <ActivityIndicator />
      </View>
    );
  }
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

// Small helper: styles rebuilt only when the theme object changes.
function useThemedStyles(factory) {
  const { theme } = useTheme();
  return useMemo(() => factory(theme), [factory, theme]);
}

// ---------- Components ----------
function SegmentedControl({ options, value, onChange }) {
  const s = useThemedStyles(createStyles);
  return (
    <View style={s.segment} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[s.segmentItem, active && s.segmentActive]}
          >
            <Text style={[s.segmentText, active && s.segmentTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SettingsScreen() {
  const { mode, setMode, isDark, systemScheme } = useTheme();
  const s = useThemedStyles(createStyles);
  const [notifications, setNotifications] = useState(true);

  return (
    <View style={s.container}>
      <Text style={s.title}>Appearance</Text>
      <SegmentedControl
        value={mode}
        onChange={setMode}
        options={[
          { value: 'light', label: '☀️ Light' },
          { value: 'dark', label: '🌙 Dark' },
          { value: 'system', label: '⚙️ System' },
        ]}
      />
      <Text style={s.muted}>
        Using {isDark ? 'dark' : 'light'} theme{mode === 'system' ? ` (device is ${systemScheme ?? 'unknown → light'})` : ''}
      </Text>

      <View style={s.card}>
        <View style={s.avatar}><Text style={s.avatarText}>AK</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Aarav Kumar</Text>
          <Text style={s.muted}>Pro member since 2023</Text>
        </View>
      </View>

      <View style={[s.card, s.between]}>
        <View>
          <Text style={s.cardTitle}>Notifications</Text>
          <Text style={s.muted}>{notifications ? 'On' : 'Off'}</Text>
        </View>
        <Switch value={notifications} onValueChange={setNotifications} />
      </View>

      <View style={s.stats}>
        {[['128', 'Orders'], ['4.9', 'Rating'], ['12', 'Reviews']].map(([n, l]) => (
          <View key={l} style={s.stat}>
            <Text style={s.statNum}>{n}</Text>
            <Text style={s.muted}>{l}</Text>
          </View>
        ))}
      </View>

      <Pressable style={({ pressed }) => [s.button, pressed && { opacity: 0.8 }]}>
        <Text style={s.buttonText}>Primary action</Text>
      </Pressable>
    </View>
  );
}

// Module-scope factory: stable identity, so useThemedStyles only recomputes on theme change.
function createStyles(t) {
  const c = t.colors;
  return StyleSheet.create({
    container: { flex: 1, paddingTop: 48, paddingHorizontal: t.spacing(5), gap: t.spacing(4), backgroundColor: c.background },
    title: { fontSize: 28, fontWeight: '800', color: c.text },
    muted: { color: c.muted, fontSize: 13 },
    segment: { flexDirection: 'row', backgroundColor: c.segment, borderRadius: t.radius.md, padding: 4 },
    segmentItem: { flex: 1, paddingVertical: 10, borderRadius: t.radius.sm, alignItems: 'center' },
    segmentActive: { backgroundColor: c.card, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
    segmentText: { color: c.muted, fontWeight: '600' },
    segmentTextActive: { color: c.text },
    card: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), padding: t.spacing(4), borderRadius: t.radius.lg, backgroundColor: c.card, borderWidth: 1, borderColor: c.border },
    between: { justifyContent: 'space-between' },
    avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: c.primary, fontWeight: '800' },
    cardTitle: { color: c.text, fontSize: 16, fontWeight: '700' },
    stats: { flexDirection: 'row', gap: t.spacing(3) },
    stat: { flex: 1, alignItems: 'center', paddingVertical: t.spacing(3), borderRadius: t.radius.md, backgroundColor: c.card, borderWidth: 1, borderColor: c.border },
    statNum: { color: c.text, fontSize: 20, fontWeight: '800' },
    button: { backgroundColor: c.primary, paddingVertical: 14, borderRadius: t.radius.md, alignItems: 'center' },
    buttonText: { color: c.onPrimary, fontWeight: '700', fontSize: 16 },
  });
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsScreen />
    </ThemeProvider>
  );
}
