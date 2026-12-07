import { createContext, useContext, useState, useMemo } from 'react';
import {
  MemoryRouter, Routes, Route, NavLink, Navigate, Outlet, useLocation, useNavigate,
} from 'react-router-dom';

/* ---------- auth ---------- */
const AuthContext = createContext(null);

// Fake API: resolves after 600ms; "admin" gets the admin role
const fakeLogin = (username) =>
  new Promise((resolve, reject) =>
    setTimeout(() => {
      if (!username.trim()) reject(new Error('Username is required'));
      else resolve({ name: username.trim(), role: username.trim().toLowerCase() === 'admin' ? 'admin' : 'user' });
    }, 600)
  );

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() => ({
    user,
    login: async (username) => setUser(await fakeLogin(username)),
    logout: () => setUser(null),
  }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

/* ---------- guards ---------- */
function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // replace: so Back doesn't bounce to the protected page again
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Outlet />;
}

/* ---------- pages ---------- */
function Home() {
  return <><h2>🏠 Home</h2><p>Public page – anyone can see this.</p></>;
}

function Dashboard() {
  const { user } = useAuth();
  return <><h2>📊 Dashboard</h2><p>Welcome back, <b>{user.name}</b> ({user.role}).</p></>;
}

function Settings() {
  return <><h2>⚙️ Settings</h2><p>Admins only. Try logging in as “admin”.</p></>;
}

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={from} replace />; // already logged in

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(name);
      navigate(from, { replace: true }); // go back to where they wanted to be
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="login">
      <h2>🔐 Login</h2>
      {location.state?.from && <p className="note">Please log in to view <code>{from}</code></p>}
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Username (try 'admin')" autoFocus />
      <button disabled={loading}>{loading ? 'Logging in…' : 'Login'}</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

const Unauthorized = () => <><h2>⛔ 403</h2><p>You don’t have permission to view this page.</p></>;
const NotFound = () => <><h2>404</h2><p>Page not found.</p></>;

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  return (
    <nav className="nav">
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/settings">Settings</NavLink>
      <NavLink to="/nope">Broken link</NavLink>
      <span className="spacer" />
      {user ? (
        <>
          <span className="user">👤 {user.name}</span>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <NavLink to="/login">Login</NavLink>
      )}
      <code className="path">{location.pathname}</code>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MemoryRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </MemoryRouter>
    </AuthProvider>
  );
}
