import { createContext, useContext, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

const LOGIN_URL = 'https://dummyjson.com/auth/login';
const ME_URL = 'https://dummyjson.com/auth/me';

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

// TODO: decodeJwt(token) – base64url payload → JSON (never throw)

function AuthProvider({ children }) {
  // TODO: status 'restoring' | 'signedOut' | 'signedIn', restore tokens from AsyncStorage on mount
  // TODO: signIn (POST login, store tokens), signOut (clear storage), authFetch (Bearer header, 401 → signOut)
  const value = { status: 'signedOut' };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.demo}>Demo: emilys / emilyspass</Text>
      <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Sign in</Text>
      </Pressable>
    </View>
  );
}

// TODO: SplashScreen, HomeScreen, ProfileScreen, and a tiny navigator that picks Auth stack vs App stack

function RootNavigator() {
  const { status } = useAuth();
  return status === 'signedOut' ? <LoginScreen /> : <Text>TODO</Text>;
}

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 48, paddingHorizontal: 24, gap: 12, backgroundColor: '#f8fafc' },
  title: { fontSize: 28, fontWeight: '800' },
  demo: { color: '#6b7280' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, backgroundColor: '#fff' },
  button: { backgroundColor: '#4f46e5', padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});
