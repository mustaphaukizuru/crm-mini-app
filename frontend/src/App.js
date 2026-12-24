import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Contacts  from './pages/Contacts';
import Deals     from './pages/Deals';
import EmailLogs from './pages/EmailLogs';
import Login from './pages/Login';
import { isSignedIn, signOut } from './api';

const isDemo = process.env.REACT_APP_DEMO === 'true';

function DemoBanner() {
  return (
    <p style={{ margin: 0, padding: '9px 16px', background: '#f3e8ff', color: '#3b0764', fontSize: 14, textAlign: 'center' }}>
      Demo with invented data. Try anything: changes stay in this tab and reset when you reload.{' '}
      <a style={{ color: '#5b21b6', fontWeight: 600 }} href="https://github.com/mustaphaukizuru/crm-mini-app">See the code</a>
    </p>
  );
}

function Nav() {
  const location = useLocation();
  const active = (path) => ({
    ...s.link,
    ...(location.pathname === path ? s.activeLink : {}),
  });
  return (
    <nav style={s.nav}>
      <div style={s.navLeft}>
        <span style={s.icon}>📊</span>
        <span style={s.brand}>CRM Mini App</span>
        <span style={s.sub}>by Mustapha Ukizuru</span>
      </div>
      <div style={s.navLinks}>
        <Link style={active('/')}         to="/">Dashboard</Link>
        <Link style={active('/contacts')} to="/contacts">Contacts</Link>
        <Link style={active('/deals')}    to="/deals">Deals</Link>
        <Link style={active('/emails')}   to="/emails">Email Log</Link>
        <button style={s.signOut} onClick={() => signOut().catch(() => {})}>Sign out</button>
      </div>
    </nav>
  );
}

export default function App() {
  const [signedIn, setSignedIn] = useState(isSignedIn);

  useEffect(() => {
    const onSignedOut = () => setSignedIn(false);
    window.addEventListener('crm-signed-out', onSignedOut);
    return () => window.removeEventListener('crm-signed-out', onSignedOut);
  }, []);

  if (!signedIn) {
    return (
      <>
        {isDemo && <DemoBanner />}
        <Login onSignedIn={() => setSignedIn(true)} />
      </>
    );
  }

  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      {isDemo && <DemoBanner />}
      <Nav />
      <div style={s.content}>
        <Routes>
          <Route path="/"         element={<Dashboard />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/deals"    element={<Deals />} />
          <Route path="/emails"   element={<EmailLogs />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

const s = {
  nav:      { background: '#1e3a5f', padding: '13px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  navLeft:  { display: 'flex', alignItems: 'center', gap: 10 },
  icon:     { fontSize: 18 },
  brand:    { color: '#fff', fontWeight: 700, fontSize: 16 },
  sub:      { color: '#7ba3d4', fontSize: 13 },
  navLinks: { display: 'flex', gap: 4 },
  link:     { color: 'rgba(255,255,255,0.75)', textDecoration: 'none', fontSize: 14, padding: '7px 14px', borderRadius: 6 },
  activeLink: { color: '#fff', background: 'rgba(255,255,255,0.15)', fontWeight: 600 },
  signOut:  { color: '#fff', background: 'transparent', border: '1px solid rgba(255,255,255,0.4)', fontSize: 14, padding: '6px 14px', borderRadius: 6, marginLeft: 8, cursor: 'pointer' },
  content:  { padding: '28px', maxWidth: 1140, margin: '0 auto' },
};
