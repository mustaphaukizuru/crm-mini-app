import React, { useState } from 'react';
import { signIn } from '../api';
import { Logo, People } from '../ui';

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
    <main className="login">
      <div className="in">
        <form onSubmit={handleSubmit}>
          <div style={{ color: 'var(--teal)', marginLeft: -8, marginBottom: 32 }}><Logo /></div>
          <h1>Sign in</h1>
          <p className="muted">Your contacts, deals and conversations.</p>
          {error && <p role="alert" className="error">{error}</p>}
          <label htmlFor="username">Username<input id="username" className="input" value={username} autoComplete="username" required onChange={(e) => setUsername(e.target.value)} /></label>
          <label htmlFor="password">Password<input id="password" type="password" className="input" value={password} autoComplete="current-password" required onChange={(e) => setPassword(e.target.value)} /></label>
          <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
      <aside className="scene"><People dark /><h2>Remember every person behind the sale</h2></aside>
    </main>
  );
}
