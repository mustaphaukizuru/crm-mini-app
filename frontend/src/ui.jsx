import React, { useEffect, useRef } from 'react';

export const money = (n) => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
export const day = (iso) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : 'No date');

export const STAGES = [
  { key: 'prospecting', label: 'Prospecting', color: '#7fb3b6' },
  { key: 'proposal', label: 'Proposal', color: '#2f8087' },
  { key: 'negotiation', label: 'Negotiation', color: '#f2643d' },
  { key: 'closed_won', label: 'Won', color: '#1d7a4c' },
  { key: 'closed_lost', label: 'Lost', color: '#97a5a7' },
];
export const isOpen = (d) => !d.stage.startsWith('closed');

const TONES = {
  lead: ['var(--coral-50)', 'var(--coral-ink)', 'Lead'], prospect: ['var(--amber-50)', 'var(--amber)', 'Prospect'],
  customer: ['var(--green-50)', 'var(--green)', 'Customer'], inactive: ['#e9eeee', 'var(--ink-2)', 'Inactive'],
  outbound: ['var(--teal-50)', 'var(--teal-2)', 'Sent'], inbound: ['var(--coral-50)', 'var(--coral-ink)', 'Received'],
};
export function Pill({ kind }) {
  const [b, f, label] = TONES[kind];
  return <span className="pill" style={{ '--b': b, '--f': f }}>{label}</span>;
}

const FACES = [['#dcecec', '#0d4349'], ['#fdeae4', '#8f2b0e'], ['#e6e9f7', '#31407f'], ['#fdf1d6', '#6b4500'], ['#e2f3ea', '#155a38']];
export function Avatar({ name = '?' }) {
  const [b, f] = FACES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % FACES.length];
  return <span className="avatar" aria-hidden="true" style={{ '--b': b, '--f': f }}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>;
}

// A C with a dot moving in: someone getting closer.
export const Logo = () => (
  <span className="logo">
    <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M50.500 17.500a23 23 0 1 0 0 29" fill="none" stroke="currentColor" strokeWidth="11" /><circle cx="44" cy="32" r="8" fill="#f2643d" /></svg>
    Cercana
  </span>
);

const PATHS = {
  home: 'M3 11.500 12 4l9 7.500M5.500 10v10h13V10', people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2.500 21c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 3.500a4 4 0 0 1 0 7.200M18 14.800c2.200.9 3.500 3 3.500 6.200',
  deals: 'M4 4h4v16H4zM10 4h4v11h-4zM16 4h4v7h-4z', mail: 'M3 5.500h18v13H3zM3.500 6.500 12 13l8.500-6.500', out: 'M14 4h5v16h-5M10 8l-4 4 4 4M6.500 12H15',
};
export const Icon = ({ name }) => <svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;

// People joined by lines, one of them stepping closer.
export const People = ({ dark }) => {
  const line = dark ? '#3f7f85' : '#c4d6d6';
  const head = dark ? '#cfe3e4' : '#0d4349';
  const Person = ({ x, y, s = 1, c = head }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}><circle cy="-17" r="13" /><path d="M-24 28c0-17 10-26 24-26s24 9 24 26z" /></g>;
  return (
    <svg viewBox="0 0 420 220" aria-hidden="true">
      <g fill="none" stroke={line} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round"><path d="M80 70C150 40 170 90 214 108M340 60C300 60 270 80 232 104M90 180c50 0 80-20 116-46M338 180c-40 0-70-20-102-46" /></g>
      <Person x={64} y={78} s={0.9} /><Person x={360} y={64} s={0.8} /><Person x={70} y={184} s={0.75} /><Person x={356} y={184} s={0.9} />
      <circle cx="220" cy="118" r="54" fill={dark ? '#14575e' : '#e4f0f0'} /><Person x={220} y={124} s={1.25} c="#f2643d" />
    </svg>
  );
};

export function Empty({ title, children }) {
  return <div className="empty"><People /><h2>{title}</h2><p className="muted">{children}</p></div>;
}

export function Dialog({ title, onClose, drawer, children }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el.showModal(); return () => el.close(); }, []);
  return (
    <dialog ref={ref} className={drawer ? 'drawer' : undefined} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      {children}
    </dialog>
  );
}

export const Field = ({ label, wide, children }) => <label className={wide ? 'wide' : undefined}>{label}{children}</label>;

export function useSet(initial) {
  const [form, setForm] = React.useState(initial);
  return [form, (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))];
}
