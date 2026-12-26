import React, { useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import Contacts from './pages/Contacts';
import Dashboard from './pages/Dashboard';
import Deals from './pages/Deals';
import EmailLogs from './pages/EmailLogs';
import Login from './pages/Login';
import { isSignedIn, signOut } from './api';
import { Icon, Logo } from './ui';
import './styles.css';

const isDemo = process.env.REACT_APP_DEMO === 'true';
const NAV = [['/', 'home', 'Today'], ['/contacts', 'people', 'Contacts'], ['/deals', 'deals', 'Deals'], ['/emails', 'mail', 'Conversations']];

const DemoBanner = () => (
  <p className="demo">
    Demo with invented data. Try anything: changes stay in this tab and reset when you reload.{' '}
    <a href="https://github.com/mustaphaukizuru/crm-mini-app">See the code</a>
  </p>
);

export default function App() {
  const [signedIn, setSignedIn] = useState(isSignedIn);

  useEffect(() => {
    const onSignedOut = () => setSignedIn(false);
    window.addEventListener('crm-signed-out', onSignedOut);
    return () => window.removeEventListener('crm-signed-out', onSignedOut);
  }, []);

  if (!signedIn) return <>{isDemo && <DemoBanner />}<Login onSignedIn={() => setSignedIn(true)} /></>;

  return (
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      {isDemo && <DemoBanner />}
      <div className="shell">
        <div className="side">
          <div className="side-in">
            <Logo />
            <nav aria-label="Main">
              {NAV.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : undefined)}><Icon name={icon} />{label}</NavLink>)}
            </nav>
            <button type="button" className="out" onClick={() => signOut().catch(() => {})}><Icon name="out" />Sign out</button>
          </div>
        </div>
        <main className="main">
          <div className="page">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/deals" element={<Deals />} />
              <Route path="/emails" element={<EmailLogs />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
