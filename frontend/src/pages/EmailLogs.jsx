import React, { useEffect, useState } from 'react';
import { getEmails, addEmail, deleteEmail, getContacts } from '../api';

const DIR_COLORS = {
  outbound: { bg: '#fffbeb', text: '#e3a008', border: '#fde68a' },
  inbound:  { bg: '#ebf8ff', text: '#2b6cb0', border: '#bee3f8' },
};
const EMPTY = { contact: '', direction: 'outbound', subject: '', body: '' };

export default function EmailLogs() {
  const [emails, setEmails]     = useState([]);
  const [contacts, setContacts] = useState([]);
  const [form, setForm]         = useState(EMPTY);
  const [filterDir, setFilter]  = useState('');
  const [filterContact, setFilterContact] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const load = (params = {}) => {
    setLoading(true);
    Promise.all([getEmails(params), getContacts()])
      .then(([e, c]) => { setEmails(e.data); setContacts(c.data); setLoading(false); })
      .catch(() => { setError('Could not load emails.'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleFilter = (dir, contact) => {
    const params = {};
    if (dir)     params.direction = dir;
    if (contact) params.contact   = contact;
    load(params);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, contact: form.contact || null };
    addEmail(payload).then(() => {
      load();
      setForm(EMPTY);
      setShowForm(false);
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this email log?')) deleteEmail(id).then(() => load());
  };

  const visible = emails.filter(e => {
    if (filterDir     && e.direction !== filterDir)          return false;
    if (filterContact && String(e.contact) !== filterContact) return false;
    return true;
  });

  return (
    <div>
      <div style={s.topBar}>
        <div>
          <h1 style={s.title}>Email Log</h1>
          <p style={s.sub}>{emails.length} emails recorded</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={s.btnPrimary}>
          {showForm ? 'Close Form' : '+ Log Email'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={s.formCard}>
          <h3 style={s.formTitle}>Log New Email</h3>
          <form onSubmit={handleSubmit}>
            <div style={s.formGrid}>
              <select value={form.direction}
                onChange={e => setForm({...form, direction: e.target.value})} style={s.input}>
                <option value="outbound">Outbound (sent)</option>
                <option value="inbound">Inbound (received)</option>
              </select>
              <select value={form.contact}
                onChange={e => setForm({...form, contact: e.target.value})} style={s.input}>
                <option value="">No contact linked</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.full_name} — {c.company}</option>
                ))}
              </select>
              <input required placeholder="Email subject" value={form.subject}
                onChange={e => setForm({...form, subject: e.target.value})}
                style={{ ...s.input, gridColumn: 'span 2' }} />
            </div>
            <textarea required placeholder="Email body / content..."
              value={form.body}
              onChange={e => setForm({...form, body: e.target.value})}
              style={{ ...s.input, width: '100%', minHeight: 120, marginTop: 10,
                resize: 'vertical', boxSizing: 'border-box' }} />
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <button type="submit" style={s.btnPrimary}>Save Email Log</button>
              <button type="button"
                onClick={() => { setForm(EMPTY); setShowForm(false); }}
                style={s.btnSecondary}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={s.filterRow}>
        <select value={filterDir}
          onChange={e => { setFilter(e.target.value); handleFilter(e.target.value, filterContact); }}
          style={s.input}>
          <option value="">All directions</option>
          <option value="outbound">Outbound</option>
          <option value="inbound">Inbound</option>
        </select>
        <select value={filterContact}
          onChange={e => { setFilterContact(e.target.value); handleFilter(filterDir, e.target.value); }}
          style={s.input}>
          <option value="">All contacts</option>
          {contacts.map(c => (
            <option key={c.id} value={c.id}>{c.full_name}</option>
          ))}
        </select>
        <span style={s.count}>{visible.length} result{visible.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Email list */}
      {loading && <p style={{ color: '#718096' }}>Loading...</p>}
      {error   && <p style={{ color: '#e53e3e' }}>{error}</p>}
      {!loading && !error && (
        <div>
          {visible.length === 0 && (
            <div style={s.empty}>No emails found. Log your first email above.</div>
          )}
          {visible.map(e => {
            const dc   = DIR_COLORS[e.direction];
            const open = expanded === e.id;
            return (
              <div key={e.id} style={s.emailCard}>
                <div style={s.emailTop} onClick={() => setExpanded(open ? null : e.id)}>
                  <div style={s.emailLeft}>
                    <span style={{ background: dc.bg, color: dc.text,
                      border: `1px solid ${dc.border}`,
                      padding: '2px 10px', borderRadius: 12,
                      fontSize: 11, fontWeight: 700, marginRight: 10 }}>
                      {e.direction === 'outbound' ? '↑ Sent' : '↓ Received'}
                    </span>
                    <span style={s.emailSubject}>{e.subject}</span>
                    {e.contact_name && (
                      <span style={s.emailContact}>· {e.contact_name}</span>
                    )}
                  </div>
                  <div style={s.emailRight}>
                    <span style={s.emailDate}>
                      {new Date(e.sent_at).toLocaleDateString('en-GB', {
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                    <span style={s.chevron}>{open ? '▲' : '▼'}</span>
                  </div>
                </div>
                {open && (
                  <div style={s.emailBody}>
                    <pre style={s.emailPre}>{e.body}</pre>
                    <button onClick={() => handleDelete(e.id)}
                      style={{ ...s.btnSm, color: '#e53e3e', borderColor: '#fca5a5', marginTop: 12 }}>
                      Delete Log
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const s = {
  topBar:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  title:       { fontSize: 22, fontWeight: 600, margin: 0, color: '#1a202c' },
  sub:         { margin: '4px 0 0', fontSize: 14, color: '#718096' },
  formCard:    { background: '#f7fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '20px 24px', marginBottom: 20 },
  formTitle:   { fontSize: 15, fontWeight: 600, marginBottom: 14, color: '#2d3748' },
  formGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 10 },
  filterRow:   { display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' },
  count:       { fontSize: 13, color: '#718096' },
  input:       { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 },
  btnPrimary:  { padding: '8px 18px', background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 500 },
  btnSecondary:{ padding: '8px 18px', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  btnSm:       { padding: '5px 12px', border: '1px solid #d1d5db', borderRadius: 4, cursor: 'pointer', fontSize: 12, background: '#fff', color: '#374151' },
  empty:       { textAlign: 'center', padding: '40px', color: '#a0aec0', background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0' },
  emailCard:   { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, marginBottom: 10, overflow: 'hidden' },
  emailTop:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', cursor: 'pointer' },
  emailLeft:   { display: 'flex', alignItems: 'center', flex: 1, flexWrap: 'wrap', gap: 4 },
  emailSubject:{ fontSize: 14, fontWeight: 600, color: '#2d3748' },
  emailContact:{ fontSize: 13, color: '#718096' },
  emailRight:  { display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 },
  emailDate:   { fontSize: 12, color: '#a0aec0' },
  chevron:     { fontSize: 10, color: '#a0aec0' },
  emailBody:   { borderTop: '1px solid #f3f4f6', padding: '16px 18px', background: '#fafafa' },
  emailPre:    { margin: 0, fontSize: 13, color: '#4a5568', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit' },
};
