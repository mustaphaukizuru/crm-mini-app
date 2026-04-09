import React, { useEffect, useState } from 'react';
import { getDeals, addDeal, updateDeal, deleteDeal, getContacts } from '../api';

const STAGES = [
  { key:'prospecting',  label:'Prospecting',  color:'#3182ce', bg:'#ebf8ff' },
  { key:'proposal',     label:'Proposal',     color:'#805ad5', bg:'#faf5ff' },
  { key:'negotiation',  label:'Negotiation',  color:'#e3a008', bg:'#fffbeb' },
  { key:'closed_won',   label:'Closed Won',   color:'#38a169', bg:'#f0fff4' },
  { key:'closed_lost',  label:'Closed Lost',  color:'#e53e3e', bg:'#fff5f5' },
];
const EMPTY = { title:'', contact:'', value:'', stage:'prospecting', notes:'', close_date:'' };

export default function Deals() {
  const [deals, setDeals]     = useState([]);
  const [contacts, setContacts] = useState([]);
  const [form, setForm]       = useState(EMPTY);
  const [editId, setEditId]   = useState(null);
  const [filterStage, setFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([getDeals(), getContacts()])
      .then(([d, c]) => { setDeals(d.data); setContacts(c.data); setLoading(false); })
      .catch(() => { setError('Could not load deals.'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, contact: form.contact || null, value: parseFloat(form.value) || 0 };
    const action  = editId ? updateDeal(editId, payload) : addDeal(payload);
    action.then(() => { load(); setForm(EMPTY); setEditId(null); setShowForm(false); });
  };

  const handleEdit = (d) => {
    setEditId(d.id);
    setForm({ title:d.title, contact:d.contact||'', value:d.value, stage:d.stage,
      notes:d.notes, close_date:d.close_date||'' });
    setShowForm(true);
    window.scrollTo({ top:0, behavior:'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this deal?')) deleteDeal(id).then(load);
  };

  const visible = filterStage ? deals.filter(d => d.stage === filterStage) : deals;
  const pipelineValue = deals
    .filter(d => !['closed_won','closed_lost'].includes(d.stage))
    .reduce((sum, d) => sum + parseFloat(d.value || 0), 0);

  return (
    <div>
      <div style={s.topBar}>
        <div>
          <h1 style={s.title}>Deals</h1>
          <p style={s.sub}>Pipeline: <strong style={{ color:'#805ad5' }}>${pipelineValue.toLocaleString()}</strong></p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={s.btnPrimary}>
          {showForm ? 'Close Form' : '+ Add Deal'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={s.formCard}>
          <h3 style={s.formTitle}>{editId ? 'Edit Deal' : 'New Deal'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={s.formGrid}>
              <input required placeholder="Deal title" value={form.title}
                onChange={e => setForm({...form, title:e.target.value})} style={s.input} />
              <input placeholder="Value (USD)" type="number" min="0" value={form.value}
                onChange={e => setForm({...form, value:e.target.value})} style={s.input} />
              <select value={form.stage} onChange={e => setForm({...form, stage:e.target.value})} style={s.input}>
                {STAGES.map(st => <option key={st.key} value={st.key}>{st.label}</option>)}
              </select>
              <select value={form.contact} onChange={e => setForm({...form, contact:e.target.value})} style={s.input}>
                <option value="">No contact linked</option>
                {contacts.map(c => <option key={c.id} value={c.id}>{c.full_name} — {c.company}</option>)}
              </select>
              <input placeholder="Expected close date" type="date" value={form.close_date}
                onChange={e => setForm({...form, close_date:e.target.value})} style={s.input} />
              <input placeholder="Notes" value={form.notes}
                onChange={e => setForm({...form, notes:e.target.value})} style={s.input} />
            </div>
            <div style={{ display:'flex', gap:8, marginTop:14 }}>
              <button type="submit" style={s.btnPrimary}>{editId ? 'Save Changes' : 'Add Deal'}</button>
              <button type="button" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(false); }}
                style={s.btnSecondary}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Stage filter */}
      <div style={s.filterRow}>
        <button onClick={() => setFilter('')}
          style={{ ...s.filterBtn, ...(filterStage === '' ? s.filterActive : {}) }}>
          All <span style={s.count}>{deals.length}</span>
        </button>
        {STAGES.map(st => (
          <button key={st.key} onClick={() => setFilter(st.key)}
            style={{ ...s.filterBtn, ...(filterStage === st.key
              ? { background:st.bg, color:st.color, borderColor:st.color }
              : {}) }}>
            {st.label}
            <span style={s.count}>{deals.filter(d => d.stage === st.key).length}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      {loading && <p style={{ color:'#718096' }}>Loading...</p>}
      {error   && <p style={{ color:'#e53e3e' }}>{error}</p>}
      {!loading && !error && (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>{['Title','Contact','Value','Stage','Close Date','Notes','Actions']
                .map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr><td colSpan={7} style={{ ...s.td, textAlign:'center', color:'#a0aec0' }}>
                  No deals found.
                </td></tr>
              )}
              {visible.map(d => {
                const st = STAGES.find(x => x.key === d.stage) || STAGES[0];
                return (
                  <tr key={d.id} style={s.tr}>
                    <td style={{ ...s.td, fontWeight:500 }}>{d.title}</td>
                    <td style={s.td}>{d.contact_name || '—'}</td>
                    <td style={{ ...s.td, fontWeight:600, color:'#2d3748' }}>
                      ${Number(d.value).toLocaleString()}
                    </td>
                    <td style={s.td}>
                      <span style={{ background:st.bg, color:st.color, padding:'3px 10px',
                        borderRadius:12, fontSize:12, fontWeight:500 }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ ...s.td, color:'#718096', fontSize:12 }}>
                      {d.close_date || '—'}
                    </td>
                    <td style={{ ...s.td, color:'#718096', maxWidth:160,
                      overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {d.notes || '—'}
                    </td>
                    <td style={s.td}>
                      <button onClick={() => handleEdit(d)} style={s.btnSm}>Edit</button>
                      <button onClick={() => handleDelete(d.id)}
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
  topBar:    { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 },
  title:     { fontSize:22, fontWeight:600, margin:0, color:'#1a202c' },
  sub:       { margin:'4px 0 0', fontSize:14, color:'#718096' },
  formCard:  { background:'#f7fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:'20px 24px', marginBottom:20 },
  formTitle: { fontSize:15, fontWeight:600, marginBottom:14, color:'#2d3748' },
  formGrid:  { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:10 },
  filterRow: { display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' },
  filterBtn: { padding:'6px 12px', border:'1px solid #e2e8f0', borderRadius:6, cursor:'pointer', fontSize:13, background:'#fff', color:'#718096', display:'flex', alignItems:'center', gap:6 },
  filterActive: { background:'#1e3a5f', color:'#fff', borderColor:'#1e3a5f' },
  count:     { background:'rgba(0,0,0,0.1)', borderRadius:10, padding:'1px 7px', fontSize:11 },
  input:     { padding:'8px 12px', border:'1px solid #d1d5db', borderRadius:6, fontSize:13 },
  btnPrimary:   { padding:'8px 18px', background:'#1e3a5f', color:'#fff', border:'none', borderRadius:6, cursor:'pointer', fontSize:13, fontWeight:500 },
  btnSecondary: { padding:'8px 18px', background:'#fff', color:'#374151', border:'1px solid #d1d5db', borderRadius:6, cursor:'pointer', fontSize:13 },
  btnSm:     { padding:'4px 10px', marginRight:4, border:'1px solid #d1d5db', borderRadius:4, cursor:'pointer', fontSize:12, background:'#fff', color:'#374151' },
  tableWrap: { overflowX:'auto' },
  table:     { width:'100%', borderCollapse:'collapse', background:'#fff', border:'1px solid #e2e8f0', borderRadius:8, overflow:'hidden' },
  th:        { padding:'11px 14px', textAlign:'left', background:'#f7fafc', fontSize:12, color:'#718096', fontWeight:600, borderBottom:'1px solid #e2e8f0' },
  tr:        { borderBottom:'1px solid #f3f4f6' },
  td:        { padding:'11px 14px', fontSize:13, color:'#374151' },
};
