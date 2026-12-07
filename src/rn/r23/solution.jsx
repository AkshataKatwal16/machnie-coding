import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOGIN_URL = 'https://dummyjson.com/auth/login';
const ME_URL = 'https://dummyjson.com/auth/me';
const KEYS = { access: 'auth.accessToken', refresh: 'auth.refreshToken' };

// ---------- JWT: header.payload.signature – the payload is base64url JSON ----------
function decodeJwt(token) {
  try {
    const part = token.split('.')[1];
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
    return JSON.parse(atob(b64));
  } catch {
    return null; // malformed token – never throw during render
  }
}

// ---------- Auth context ----------
const AuthContext = createContext(null);
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'restoring', token: null, user: null });

  const signOut = useCallback(async () => {
    await AsyncStorage.multiRemove([KEYS.access, KEYS.refresh]);
    setState({ status: 'signedOut', token: null, user: null });
  }, []);

  // Restore the session once on launch.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = await AsyncStorage.getItem(KEYS.access);
        if (!token) throw new Error('no session');
        const res = await fetch(ME_URL, { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401 || res.status === 403) {
          await AsyncStorage.multiRemove([KEYS.access, KEYS.refresh]); // expired / revoked → forget it
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const user = await res.json();
        if (!cancelled) setState({ status: 'signedIn', token, user });
      } catch {
        // No token, rejected token or offline: show Login (a valid token stays stored for the next launch).
        if (!cancelled) setState({ status: 'signedOut', token: null, user: null });
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const signIn = useCallback(async (username, password) => {
    const res = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, expiresInMins: 30 }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Login failed (${res.status})`);
    const { accessToken, refreshToken, ...user } = data;
    await AsyncStorage.multiSet([[KEYS.access, accessToken], [KEYS.refresh, refreshToken ?? '']]);
    setState({ status: 'signedIn', token: accessToken, user });
  }, []);

  // One place that attaches the token and turns a 401 into a logout.
  const authFetch = useCallback(
    async (url, options = {}) => {
      const res = await fetch(url, { ...options, headers: { ...options.headers, Authorization: `Bearer ${state.token}` } });
      if (res.status === 401) {
        await signOut();
        throw new Error('Session expired – please sign in again');
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    [state.token, signOut]
  );

  // Demo helper: corrupt the token so the next protected call returns 401.
  const breakToken = useCallback(() => setState((s) => ({ ...s, token: 'broken.token.value' })), []);

  const value = useMemo(() => ({ ...state, signIn, signOut, authFetch, breakToken }), [state, signIn, signOut, authFetch, breakToken]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ---------- tiny stack navigator ----------
function useStack(initial) {
  const [stack, setStack] = useState([initial]);
  return {
    route: stack[stack.length - 1],
    canGoBack: stack.length > 1,
    push: (name) => setStack((s) => [...s, name]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
  };
}

function ScreenHeader({ title, nav }) {
  return (
    <View style={styles.header}>
      {nav.canGoBack ? <Pressable onPress={nav.back} hitSlop={10}><Text style={styles.link}>‹ Back</Text></Pressable> : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

// ---------- Auth stack ----------
function LoginScreen({ nav }) {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);

  const submit = async () => {
    if (inFlight.current) return; // double tap guard
    if (!username.trim() || !password) return setError('Enter username and password');
    inFlight.current = true;
    setLoading(true);
    setError('');
    try {
      await signIn(username.trim(), password); // on success the provider swaps stacks and unmounts us
    } catch (e) {
      setError(e.message);
      setPassword('');
      setLoading(false);
      inFlight.current = false;
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Welcome back" nav={nav} />
      <View style={styles.demo}>
        <Text style={styles.demoText}>Demo credentials: <Text style={styles.bold}>emilys</Text> / <Text style={styles.bold}>emilyspass</Text></Text>
      </View>
      <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={submit} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={[styles.button, loading && styles.disabled]} onPress={submit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </Pressable>
      <Pressable onPress={() => nav.push('help')}><Text style={[styles.link, { textAlign: 'center' }]}>Trouble signing in?</Text></Pressable>
    </View>
  );
}

function HelpScreen({ nav }) {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Help" nav={nav} />
      <Text style={styles.body}>This demo uses DummyJSON. Sign in with emilys / emilyspass. Your tokens are kept in AsyncStorage so the session survives a reload.</Text>
    </View>
  );
}

function AuthStack() {
  const nav = useStack('login');
  return nav.route === 'help' ? <HelpScreen nav={nav} /> : <LoginScreen nav={nav} />;
}

// ---------- App stack ----------
function HomeScreen({ nav }) {
  const { user, token, signOut, breakToken } = useAuth();
  const payload = decodeJwt(token);
  const expires = payload?.exp ? new Date(payload.exp * 1000) : null;
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <ScreenHeader title={`Hi, ${user?.firstName ?? user?.username ?? 'there'} 👋`} nav={nav} />
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Access token</Text>
        {payload ? (
          <>
            <Text style={styles.body}>Subject: {payload.username ?? payload.id}</Text>
            <Text style={styles.body}>Expires: {expires ? expires.toLocaleString() : 'never'}</Text>
            {expires && expires < new Date() && <Text style={styles.error}>Expired</Text>}
          </>
        ) : (
          <Text style={styles.error}>Token could not be decoded</Text>
        )}
      </View>
      <Pressable style={styles.button} onPress={() => nav.push('profile')}><Text style={styles.buttonText}>View profile (GET /auth/me)</Text></Pressable>
      <Pressable style={styles.secondary} onPress={breakToken}><Text style={styles.secondaryText}>Simulate expired token</Text></Pressable>
      <Pressable style={styles.danger} onPress={signOut}><Text style={styles.buttonText}>Log out</Text></Pressable>
    </ScrollView>
  );
}

function ProfileScreen({ nav }) {
  const { authFetch } = useAuth();
  const [state, setState] = useState({ loading: true, data: null, error: null });
  useEffect(() => {
    let ignore = false;
    authFetch(ME_URL)
      .then((data) => !ignore && setState({ loading: false, data, error: null }))
      .catch((e) => !ignore && setState({ loading: false, data: null, error: e.message }));
    return () => { ignore = true; };
  }, [authFetch]);
  const u = state.data;
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Profile" nav={nav} />
      {state.loading && <ActivityIndicator size="large" />}
      {state.error && <Text style={styles.error}>{state.error}</Text>}
      {u && (
        <View style={[styles.card, { alignItems: 'center' }]}>
          <Image source={{ uri: u.image }} style={styles.avatar} />
          <Text style={styles.cardTitle}>{u.firstName} {u.lastName}</Text>
          <Text style={styles.body}>@{u.username} · {u.email}</Text>
        </View>
      )}
    </View>
  );
}

function AppStack() {
  const nav = useStack('home');
  return nav.route === 'profile' ? <ProfileScreen nav={nav} /> : <HomeScreen nav={nav} />;
}

function RootNavigator() {
  const { status } = useAuth();
  if (status === 'restoring')
    return (
      <View style={styles.splash}>
        <Text style={styles.logo}>🔐</Text>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.body}>Restoring session…</Text>
      </View>
    );
  // Switching the whole stack also resets its history – no "back" into Login after signing in.
  return status === 'signedIn' ? <AppStack /> : <AuthStack />;
}

export default function App() {
  return (
    <View style={styles.container}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, backgroundColor: '#f8fafc' },
  screen: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 24, gap: 14 },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  logo: { fontSize: 56 },
  header: { gap: 6, marginBottom: 6 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  link: { color: '#4f46e5', fontSize: 15, fontWeight: '600' },
  demo: { backgroundColor: '#eef2ff', borderRadius: 10, padding: 12 },
  demoText: { color: '#3730a3' },
  bold: { fontWeight: '800' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#fff', fontSize: 16 },
  error: { color: '#b91c1c' },
  button: { backgroundColor: '#4f46e5', paddingVertical: 14, borderRadius: 12, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  disabled: { opacity: 0.6 },
  secondary: { backgroundColor: '#e0e7ff', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  secondaryText: { color: '#3730a3', fontWeight: '700' },
  danger: { backgroundColor: '#ef4444', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 6, borderWidth: 1, borderColor: '#e5e7eb' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#111827' },
  body: { color: '#4b5563', lineHeight: 20 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#e5e7eb' },
});
