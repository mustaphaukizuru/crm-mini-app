import React, { useState } from 'react';
import { addEmail, deleteEmail } from '../api';
import useData from '../useData';
import { Avatar, Dialog, Empty, Field, Pill, day, useSet } from '../ui';

function EmailForm({ contacts, onClose, onSaved }) {
  const [form, set] = useSet({ contact: '', direction: 'outbound', subject: '', body: '' });
  const [failed, setFailed] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await addEmail({ ...form, contact: form.contact || null });
      onSaved();
    } catch {
      setFailed(true);
    }
  };
  return (
    <Dialog title="Log an email" onClose={onClose}>
      <h2>Log an email</h2>
      {failed && <p className="error" role="alert">The email was not saved. Try again.</p>}
      <form className="form" onSubmit={submit}>
        <Field label="Contact"><select className="input" value={form.contact} onChange={set('contact')}><option value="">No contact</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}</select></Field>
        <Field label="Direction"><select className="input" value={form.direction} onChange={set('direction')}><option value="outbound">Sent</option><option value="inbound">Received</option></select></Field>
        <Field label="Subject" wide><input className="input" required value={form.subject} onChange={set('subject')} /></Field>
        <Field label="Message" wide><textarea className="input" rows="6" required value={form.body} onChange={set('body')} /></Field>
        <div className="actions wide"><button className="btn">Save email</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}

export default function EmailLogs() {
  const { data, error, load } = useData();
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  if (error) return <p className="error">The conversations did not load. Reload the page to try again.</p>;
  if (!data) return <p className="muted">Loading conversations…</p>;

  const rows = data.emails.filter((e) => !filter || e.direction === filter);
  const current = rows.find((e) => e.id === open) || rows[0];
  const remove = async () => { if (window.confirm('Delete this email from the log?')) { await deleteEmail(current.id); load(); } };

  return (
    <>
      <div className="head"><div><h1>Conversations</h1><p className="muted">{data.emails.length} emails logged</p></div><button className="btn" onClick={() => setAdding(true)}>Log an email</button></div>
      <div className="bar"><div className="chips">{[['', 'All'], ['inbound', 'Received'], ['outbound', 'Sent']].map(([k, label]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}</div></div>
      {current ? (
        <div className="card mail">
          <ul>{rows.map((e) => <li key={e.id}><button aria-current={e.id === current.id} onClick={() => setOpen(e.id)}><Avatar name={e.contact_name || '?'} /><span><strong>{e.contact_name || 'No contact'}</strong><br />{e.subject}<br /><small>{day(e.sent_at)}</small></span></button></li>)}</ul>
          <article className="letter"><Pill kind={current.direction} /><h2 style={{ fontSize: '1.5rem', marginTop: 12 }}>{current.subject}</h2><p className="muted">{current.contact_name || 'No contact'}, {day(current.sent_at)}</p><pre>{current.body}</pre><button className="btn danger small" onClick={remove}>Delete</button></article>
        </div>
      ) : <div className="card"><Empty title="No emails yet">Log the first one to start the history.</Empty></div>}
      {adding && <EmailForm contacts={data.contacts} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />}
    </>
  );
}
