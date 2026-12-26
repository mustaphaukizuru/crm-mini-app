import React from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useData from '../useData';
import { Avatar, Pill, STAGES, day, isOpen, money } from '../ui';

const sum = (rows) => rows.reduce((t, d) => t + Number(d.value || 0), 0);
const MIX = [['lead', 'Leads', '#f2643d'], ['prospect', 'Prospects', '#e5a93b'], ['customer', 'Customers', '#14575e'], ['inactive', 'Inactive', '#b4c2c3']];

function wonByMonth(deals) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { month: d.toLocaleDateString('en-US', { month: 'short' }), value: sum(deals.filter((x) => x.stage === 'closed_won' && x.close_date?.startsWith(key))) };
  });
}

export default function Dashboard() {
  const { data, error } = useData();
  if (error) return <p className="error">The server did not answer. Check that the API is running, then reload.</p>;
  if (!data) return <p className="muted">Loading your pipeline…</p>;

  const { contacts, deals, emails } = data;
  const open = deals.filter(isOpen);
  const won = deals.filter((d) => d.stage === 'closed_won');
  const lost = deals.filter((d) => d.stage === 'closed_lost');
  const rate = won.length + lost.length ? Math.round((won.length / (won.length + lost.length)) * 100) : 0;
  const next = open.filter((d) => d.close_date).sort((a, b) => a.close_date.localeCompare(b.close_date)).slice(0, 5);
  const stages = STAGES.slice(0, 3).map((s) => ({ ...s, rows: open.filter((d) => d.stage === s.key) }));
  const top = Math.max(1, ...stages.map((s) => sum(s.rows)));
  const mix = MIX.map(([key, name, color]) => ({ name, color, value: contacts.filter((c) => c.status === key).length })).filter((m) => m.value);

  return (
    <>
      <div className="head"><div><h1>Who to call today</h1><p className="muted">{next.length === 1 ? '1 deal has' : `${next.length} deals have`} a closing date coming up.</p></div><Link className="btn" style={{ textDecoration: 'none' }} to="/deals">Open the board</Link></div>
      <div className="kpis">
        <div className="card kpi lead"><p>Open pipeline</p><strong>{money(sum(open))}</strong><p>{open.length} deals</p></div>
        <div className="card kpi"><p>Won</p><strong>{money(sum(won))}</strong><p>{won.length} deals</p></div>
        <div className="card kpi"><p>Win rate</p><strong>{rate}%</strong><p>of closed deals</p></div>
        <div className="card kpi"><p>Average won deal</p><strong>{money(won.length ? sum(won) / won.length : 0)}</strong><p>{contacts.length} contacts</p></div>
      </div>
      <div className="grid">
        <section className="card c7">
          <header><h2>Won each month</h2><p>Last 6 months, USD</p></header>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={wonByMonth(deals)} margin={{ left: 0, right: 0, top: 6, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e1eaea" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#4b6063', fontSize: 14 }} />
              <YAxis width={46} axisLine={false} tickLine={false} tick={{ fill: '#4b6063', fontSize: 14 }} tickFormatter={(v) => (v ? `${v / 1000}k` : '0')} />
              <Tooltip cursor={{ fill: '#e4f0f0' }} formatter={(v) => [money(v), 'Won']} /><Bar dataKey="value" fill="#14575e" radius={[6, 6, 0, 0]} maxBarSize={54} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="card c5">
          <header><h2>Where the money is</h2></header>
          <div className="funnel">{stages.map((s) => <div key={s.key}><span>{s.label} <span className="muted">({s.rows.length})</span></span><strong>{money(sum(s.rows))}</strong><i style={{ '--w': `${(sum(s.rows) / top) * 100}%`, '--c': s.color }} /></div>)}</div>
        </section>
        <section className="card c7">
          <header><h2>Closing soon</h2></header>
          <div className="table-wrap"><table>
            <thead><tr><th>Deal</th><th className="opt">Stage</th><th>Date</th><th className="num">Value</th></tr></thead>
            <tbody>{next.map((d) => <tr key={d.id}><td><div className="who"><Avatar name={d.contact_name || d.title} /><div><strong>{d.title}</strong><small>{d.contact_name || 'No contact'}</small></div></div></td><td className="opt">{STAGES.find((s) => s.key === d.stage).label}</td><td>{day(d.close_date)}</td><td className="num">{money(d.value)}</td></tr>)}</tbody>
          </table></div>
        </section>
        <section className="card c5">
          <header><h2>Your contacts</h2></header>
          <div style={{ display: 'grid', gridTemplateColumns: '150px minmax(0, 1fr)', alignItems: 'center', gap: 18 }}>
            <PieChart width={150} height={150}><Pie data={mix} dataKey="value" innerRadius={48} outerRadius={73} paddingAngle={3} stroke="none">{mix.map((m) => <Cell key={m.name} fill={m.color} />)}</Pie></PieChart>
            <ul className="mix">{mix.map((m) => <li key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' }}><span style={{ width: 12, height: 12, borderRadius: 4, background: m.color }} />{m.name}<strong style={{ marginLeft: 'auto' }}>{m.value}</strong></li>)}</ul>
          </div>
          <header style={{ marginTop: 26, marginBottom: 14 }}><h2>Latest conversations</h2><Link to="/emails">See all</Link></header>
          <ul className="talk">{emails.slice(0, 3).map((e) => <li key={e.id}><Avatar name={e.contact_name || '?'} /><div><strong>{e.contact_name || 'No contact'}</strong> <Pill kind={e.direction} /><p>{e.subject}</p></div></li>)}</ul>
        </section>
      </div>
    </>
  );
}
