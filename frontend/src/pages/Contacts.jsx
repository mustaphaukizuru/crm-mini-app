import React, { useState } from 'react';
import { addContact, deleteContact, updateContact } from '../api';
import useData from '../useData';
import { Avatar, Dialog, Empty, Field, Pill, STAGES, day, money, useSet } from '../ui';

const EMPTY = { first_name: '', last_name: '', email: '', phone: '', company: '', position: '', status: 'lead', notes: '' };
const FILTERS = [['', 'All'], ['lead', 'Leads'], ['prospect', 'Prospects'], ['customer', 'Customers'], ['inactive', 'Inactive']];

function ContactForm({ contact, onClose, onSaved }) {
  const [form, set] = useSet(contact ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, contact[k] || ''])) : EMPTY);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      await (contact ? updateContact(contact.id, form) : addContact(form));
      onSaved();
    } catch (err) {
      setError(err.response?.data?.email?.[0] || 'The contact was not saved. Try again.');
    }
  };
  return (
    <Dialog title={contact ? 'Edit contact' : 'New contact'} onClose={onClose}>
      <h2>{contact ? 'Edit contact' : 'New contact'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <form className="form" onSubmit={submit}>
        <Field label="First name"><input className="input" required value={form.first_name} onChange={set('first_name')} /></Field>
        <Field label="Last name"><input className="input" required value={form.last_name} onChange={set('last_name')} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
        <Field label="Phone"><input className="input" type="tel" value={form.phone} onChange={set('phone')} /></Field>
        <Field label="Company"><input className="input" value={form.company} onChange={set('company')} /></Field>
        <Field label="Job title"><input className="input" value={form.position} onChange={set('position')} /></Field>
        <Field label="Status" wide><select className="input" value={form.status} onChange={set('status')}>{FILTERS.slice(1).map(([k]) => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}</select></Field>
        <Field label="Notes" wide><textarea className="input" rows="3" value={form.notes} onChange={set('notes')} /></Field>
        <div className="actions wide"><button className="btn">Save contact</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}

function Profile({ contact, deals, emails, onClose, onEdit, onDelete }) {
  const facts = [['Company', contact.company], ['Job title', contact.position], ['Email', contact.email], ['Phone', contact.phone], ['Notes', contact.notes]].filter(([, v]) => v);
  return (
    <Dialog drawer title={contact.full_name} onClose={onClose}>
      <div className="who"><Avatar name={contact.full_name} /><div><h2>{contact.full_name}</h2><Pill kind={contact.status} /></div></div>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <h3>Deals</h3>
      {deals.length ? <table><tbody>{deals.map((d) => <tr key={d.id}><td>{d.title}<br /><span className="muted">{STAGES.find((s) => s.key === d.stage).label}</span></td><td className="num">{money(d.value)}</td></tr>)}</tbody></table> : <p className="muted">No deals yet.</p>}
      <h3 style={{ marginTop: 22 }}>Conversations</h3>
      {emails.length ? <ul className="talk" style={{ marginTop: 10 }}>{emails.map((e) => <li key={e.id}><Pill kind={e.direction} /><p>{e.subject}, {day(e.sent_at)}</p></li>)}</ul> : <p className="muted">Nothing logged yet.</p>}
      <div className="actions" style={{ marginTop: 26 }}><button className="btn" onClick={onEdit}>Edit</button><button className="btn line" onClick={onClose}>Close</button><button className="btn danger" onClick={onDelete}>Delete</button></div>
    </Dialog>
  );
}

export default function Contacts() {
  const { data, error, load } = useData();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  if (error) return <p className="error">The contacts did not load. Reload the page to try again.</p>;
  if (!data) return <p className="muted">Loading contacts…</p>;

  const term = search.trim().toLowerCase();
  const rows = data.contacts.filter((c) => (!status || c.status === status) && (!term || [c.full_name, c.company, c.email].some((v) => (v || '').toLowerCase().includes(term))));
  const current = data.contacts.find((c) => c.id === open);
  const remove = async () => {
    if (!window.confirm(`Delete ${current.full_name}, with their deals and conversations?`)) return;
    await deleteContact(current.id);
    setOpen(null);
    load();
  };

  return (
    <>
      <div className="head"><div><h1>Contacts</h1><p className="muted">{data.contacts.length} people in your network</p></div><button className="btn" onClick={() => setEditing({})}>Add contact</button></div>
      <div className="bar">
        <input className="input" type="search" aria-label="Search contacts" placeholder="Search by name, company or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="chips">{FILTERS.map(([k, label]) => <button key={k} aria-pressed={status === k} onClick={() => setStatus(k)}>{label}</button>)}</div>
      </div>
      <div className="card">
        {rows.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>Name</th><th className="opt">Company</th><th>Status</th><th className="num opt">Deals</th><th className="num opt">Value</th></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id} className="click" onClick={() => setOpen(c.id)}>
                <td><div className="who"><Avatar name={c.full_name} /><div><button>{c.full_name}</button><small>{c.email}</small></div></div></td>
                <td className="opt">{c.company || 'No company'}<br /><span className="muted">{c.position}</span></td><td><Pill kind={c.status} /></td><td className="num opt">{c.deal_count}</td><td className="num opt">{money(c.total_deal_value)}</td>
              </tr>))}</tbody>
          </table></div>
        ) : <Empty title="Nobody matches">Change the search or the filter to see more people.</Empty>}
      </div>
      {current && !editing && <Profile contact={current} deals={data.deals.filter((d) => d.contact === current.id)} emails={data.emails.filter((e) => e.contact === current.id)} onClose={() => setOpen(null)} onEdit={() => setEditing(current)} onDelete={remove} />}
      {editing && <ContactForm contact={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}
