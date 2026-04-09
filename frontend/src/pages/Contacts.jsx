import React, { useEffect, useState } from 'react';
import { getContacts, addContact, updateContact, deleteContact } from '../api';

const STATUS_COLORS = {
  lead:     { bg: '#ebf8ff', text: '#2b6cb0', border: '#bee3f8' },
  prospect: { bg: '#faf5ff', text: '#6b46c1', border: '#e9d8fd' },
  customer: { bg: '#f0fff4', text: '#276749', border: '#c6f6d5' },
  inactive: { bg: '#f7fafc', text: '#718096', border: '#e2e8f0' },
};
const EMPTY = { first_name:'', last_name:'', email:'', phone:'', company:'', position:'', status:'lead', notes:'' };

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [form, setForm]         = useState(EMPTY);
  const [editId, setEditId]     = useState(null);
  const [search, setSearch]     = useState('');
  const [filterStatus, setFilter] = useState('');
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = (params = {}) => {
    setLoading(true);
    getContacts(params)
      .then(r => { setContacts(r.data); setLoading(false); })
      .catch(() => { setError('Could not load contacts.'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (val) => {
    setSearch(val);
    load({ search: val, status: filterStatus });
  };

  const handleFilter = (val) => {
    setFilter(val);
    load({ search, status: val });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const action = editId ? updateContact(editId, form) : addContact(form);
    action.then(() => { load(); setForm(EMPTY); setEditId(null); setShowForm(false); });
  };

  const handleEdit = (c) => {
    setEditId(c.id);
    setForm({ first_name: c.first_name, last_name: c.last_name, email: c.email,
      phone: c.phone, company: c.company, position: c.position, status: c.status, notes: c.notes });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this contact?')) deleteContact(id).then(() => load());
  };

  const cancel = () => { setForm(EMPTY); setEditId(null); setShowForm(false); };

  return (
    <div>
      <div style={s.topBar}>
        <h1 style={s.title}>Contacts</h1>
        <button onClick={() => setShowForm(!showForm)} style={s.btnPrimary}>
          {showForm ? 'Close Form' : '+ Add Contact'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={s.formCard}>
          <h3 style={s.formTitle}>{editId ? 'Edit Contact' : 'New Contact'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={s.formGrid}>
              <input required placeholder="First name" value={form.first_name}
                onChange={e => setForm({...form, first_name: e.target.value})} style={s.input} />
              <input required placeholder="Last name" value={form.last_name}
                onChange={e => setForm({...form, last_name: e.target.value})} style={s.input} />
              <input required placeholder="Email" type="email" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})} style={s.input} />
              <input placeholder="Phone" value={form.phone}
                onChange={e => setForm({...form, phone: e.target.value})} style={s.input} />
              <input placeholder="Company" value={form.company}
                onChange={e => setForm({...form, company: e.target.value})} style={s.input} />
              <input placeholder="Position / Job title" value={form.position}
                onChange={e => setForm({...form, position: e.target.value})} style={s.input} />
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} style={s.input}>
                <option value="lead">Lead</option>
                <option value="prospect">Prospect</option>
                <option value="customer">Customer</option>
                <option value="inactive">Inactive</option>
              </select>
              <input placeholder="Notes" value={form.notes}
                onChange={e => setForm({...form, notes: e.target.value})} style={s.input} />
            </div>
            <div style={{ display:'flex', gap:8, marginTop:14 }}>
              <button type="submit" style={s.btnPrimary}>{editId ? 'Save Changes' : 'Add Contact'}</button>
              <button type="button" onClick={cancel} style={s.btnSecondary}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Search & filter */}
      <div style={s.filterBar}>
        <input placeholder="Search name, email, company..." value={search}
          onChange={e => handleSearch(e.target.value)} style={{ ...s.input, flex: 1 }} />
        <select value={filterStatus} onChange={e => handleFilter(e.target.value)} style={s.input}>
          <option value="">All statuses</option>
          <option value="lead">Leads</option>
          <option value="prospect">Prospects</option>
          <option value="customer">Customers</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      {loading && <p style={{ color:'#718096' }}>Loading...</p>}
      {error   && <p style={{ color:'#e53e3e' }}>{error}</p>}
      {!loading && !error && (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>{['Name','Email','Phone','Company','Position','Status','Deals','Value','Actions']
                .map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {contacts.length === 0 && (
                <tr><td colSpan={9} style={{ ...s.td, textAlign:'center', color:'#a0aec0' }}>
                  No contacts found.
                </td></tr>
              )}
              {contacts.map(c => {
                const sc = STATUS_COLORS[c.status];
                return (
                  <tr key={c.id} style={s.tr}>
                    <td style={{ ...s.td, fontWeight:500 }}>{c.full_name}</td>
                    <td style={{ ...s.td, color:'#3182ce' }}>{c.email}</td>
                    <td style={s.td}>{c.phone || '—'}</td>
                    <td style={s.td}>{c.company || '—'}</td>
                    <td style={{ ...s.td, color:'#718096' }}>{c.position || '—'}</td>
                    <td style={s.td}>
                      <span style={{ background:sc.bg, color:sc.text, border:`1px solid ${sc.border}`,
                        padding:'3px 10px', borderRadius:12, fontSize:12, fontWeight:500 }}>
                        {c.status}
                      </span>
                    </td>
                    <td style={s.td}>{c.deal_count}</td>
                    <td style={s.td}>${Number(c.total_deal_value).toLocaleString()}</td>
                    <td style={s.td}>
                      <button onClick={() => handleEdit(c)} style={s.btnSm}>Edit</button>
                      <button onClick={() => handleDelete(c.id)}
                        style={{ ...s.btnSm, color:'#e53e3e', borderColor:'#fca5a5' }}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  topBar:    { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 },
  title:     { fontSize:22, fontWeight:600, margin:0, color:'#1a202c' },
  formCard:  { background:'#f7fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:'20px 24px', marginBottom:20 },
  formTitle: { fontSize:15, fontWeight:600, marginBottom:14, color:'#2d3748' },
  formGrid:  { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:10 },
  filterBar: { display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' },
  input:     { padding:'8px 12px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13, outline:'none' },
  btnPrimary:   { padding:'8px 18px', background:'#1e3a5f', color:'#fff', border:'none', borderRadius:6, cursor:'pointer', fontSize:13, fontWeight:500 },
  btnSecondary: { padding:'8px 18px', background:'#fff', color:'#374151', border:'1px solid #d1d5db', borderRadius:6, cursor:'pointer', fontSize:13 },
  btnSm:     { padding:'4px 10px', marginRight:4, border:'1px solid #d1d5db', borderRadius:4, cursor:'pointer', fontSize:12, background:'#fff', color:'#374151' },
  tableWrap: { overflowX:'auto' },
  table:     { width:'100%', borderCollapse:'collapse', background:'#fff', border:'1px solid #e2e8f0', borderRadius:8, overflow:'hidden' },
  th:        { padding:'11px 14px', textAlign:'left', background:'#f7fafc', fontSize:12, color:'#718096', fontWeight:600, borderBottom:'1px solid #e2e8f0' },
  tr:        { borderBottom:'1px solid #f3f4f6' },
  td:        { padding:'11px 14px', fontSize:13, color:'#374151' },
};
