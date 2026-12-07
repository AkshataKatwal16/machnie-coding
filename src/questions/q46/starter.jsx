import { createContext, useContext, useState } from 'react';
import { MemoryRouter, Routes, Route, Link, Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';

// NOTE: use MemoryRouter – the preview runs inside an iframe.

// TODO: AuthContext with user, login, logout
// TODO: ProtectedRoute that redirects to /login (remember where the user came from)

function Home() { return <h2>Home (public)</h2>; }
function Dashboard() { return <h2>Dashboard (protected)</h2>; }
function Login() { return <h2>Login</h2>; }

export default function App() {
  return (
    <MemoryRouter>
      <nav>
        <Link to="/">Home</Link> | <Link to="/dashboard">Dashboard</Link> | <Link to="/login">Login</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </MemoryRouter>
  );
}
