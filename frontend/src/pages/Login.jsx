import React, { useState } from 'react';
import { signIn } from '../api';

const MESSAGES = {
  400: 'That username and password do not match.',
  429: 'Too many attempts. Wait a minute and try again.',
};

// The public demo has no server, so any details work and these are filled in.
const DEMO_VALUE = process.env.REACT_APP_DEMO === 'true' ? 'demo' : '';

export default function Login({ onSignedIn }) {
  const [username, setUsername] = useState(DEMO_VALUE);
  const [password, setPassword] = useState(DEMO_VALUE);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(username, password);
      onSignedIn();
    } catch (err) {
      setError(MESSAGES[err.response?.status] || 'Could not reach the server. Try again.');
      setBusy(false);
    }
  };

  return (
    <main style={s.page}>
      <form style={s.card} onSubmit={handleSubmit}>
        <h1 style={s.title}>CRM Mini App</h1>
        <p style={s.sub}>Sign in to see your contacts and deals.</p>
        {error && <p role="alert" style={s.error}>{error}</p>}
        <label style={s.label} htmlFor="username">Username</label>
        <input id="username" style={s.input} value={username} autoComplete="username" required
               onChange={(e) => setUsername(e.target.value)} />
        <label style={s.label} htmlFor="password">Password</label>
        <input id="password" type="password" style={s.input} value={password} autoComplete="current-password" required
               onChange={(e) => setPassword(e.target.value)} />
        <button style={s.button} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}

const s = {
  page:   { minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f0f4f8', padding: 20 },
  card:   { background: '#fff', width: '100%', maxWidth: 360, padding: 32, borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.1)', boxSizing: 'border-box' },
  title:  { margin: 0, fontSize: 22, color: '#1e3a5f' },
  sub:    { margin: '6px 0 20px', color: '#4a5568', fontSize: 14 },
  error:  { background: '#fff5f5', color: '#c53030', padding: '10px 12px', borderRadius: 6, fontSize: 14 },
  label:  { display: 'block', fontSize: 14, fontWeight: 600, color: '#2d3748', marginBottom: 6 },
  input:  { width: '100%', boxSizing: 'border-box', padding: '10px 12px', marginBottom: 16, fontSize: 16, border: '1px solid #a0aec0', borderRadius: 6 },
  button: { width: '100%', padding: 12, fontSize: 15, fontWeight: 600, color: '#fff', background: '#1e3a5f', border: 0, borderRadius: 6, cursor: 'pointer' },
};
