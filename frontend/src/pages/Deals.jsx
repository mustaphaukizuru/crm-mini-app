import React, { useState } from 'react';
import { addDeal, deleteDeal, updateDeal } from '../api';
import useData from '../useData';
import { Dialog, Field, STAGES, day, isOpen, money, useSet } from '../ui';

const sum = (rows) => rows.reduce((t, d) => t + Number(d.value || 0), 0);

function DealForm({ deal, contacts, onClose, onSaved }) {
  const [form, set] = useSet({ title: deal?.title || '', contact: deal?.contact || '', value: deal?.value || '', stage: deal?.stage || 'prospecting', close_date: deal?.close_date || '', notes: deal?.notes || '' });
  const [failed, setFailed] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const body = { ...form, contact: form.contact || null, value: Number(form.value) || 0, close_date: form.close_date || null };
    try {
      await (deal ? updateDeal(deal.id, body) : addDeal(body));
      onSaved();
    } catch {
      setFailed(true);
    }
  };
  return (
    <Dialog title={deal ? 'Edit deal' : 'New deal'} onClose={onClose}>
      <h2>{deal ? 'Edit deal' : 'New deal'}</h2>
      {failed && <p className="error" role="alert">The deal was not saved. Try again.</p>}
      <form className="form" onSubmit={submit}>
        <Field label="Title" wide><input className="input" required value={form.title} onChange={set('title')} /></Field>
        <Field label="Contact"><select className="input" value={form.contact} onChange={set('contact')}><option value="">No contact</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}</select></Field>
        <Field label="Value in USD"><input className="input" type="number" min="0" step="0.01" required value={form.value} onChange={set('value')} /></Field>
        <Field label="Stage"><select className="input" value={form.stage} onChange={set('stage')}>{STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></Field>
        <Field label="Closing date"><input className="input" type="date" value={form.close_date} onChange={set('close_date')} /></Field>
        <Field label="Notes" wide><textarea className="input" rows="3" value={form.notes} onChange={set('notes')} /></Field>
        <div className="actions wide"><button className="btn">Save deal</button><button type="button" className="btn line" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}

export default function Deals() {
  const { data, error, load } = useData();
  const [editing, setEditing] = useState(null);
  if (error) return <p className="error">The deals did not load. Reload the page to try again.</p>;
  if (!data) return <p className="muted">Loading deals…</p>;

  const move = async (deal, stage) => { await updateDeal(deal.id, { stage }); load(); };
  const remove = async (deal) => { if (window.confirm(`Delete "${deal.title}"?`)) { await deleteDeal(deal.id); load(); } };

  return (
    <>
      <div className="head"><div><h1>Deals</h1><p className="muted">{money(sum(data.deals.filter(isOpen)))} still open</p></div><button className="btn" onClick={() => setEditing({})}>Add deal</button></div>
      <div className="board">
        {STAGES.map((s) => {
          const rows = data.deals.filter((d) => d.stage === s.key);
          return (
            <section className="col" key={s.key} style={{ '--c': s.color }}>
              <header><h2>{s.label} <span className="muted">{rows.length}</span></h2><span>{money(sum(rows))}</span></header>
              {rows.map((d) => (
                <article className="deal" key={d.id}>
                  <div><h3>{d.title}</h3><p>{d.contact_name || 'No contact'}</p></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><strong>{money(d.value)}</strong><p>{day(d.close_date)}</p></div>
                  <select aria-label={`Stage of ${d.title}`} value={d.stage} onChange={(e) => move(d, e.target.value)}>{STAGES.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
                  <footer><button className="link" onClick={() => setEditing(d)}>Edit</button><button className="link red" onClick={() => remove(d)}>Delete</button></footer>
                </article>
              ))}
              {!rows.length && <p className="muted" style={{ padding: 8 }}>No deals here.</p>}
            </section>
          );
        })}
      </div>
      {editing && <DealForm deal={editing.id ? editing : null} contacts={data.contacts} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}
