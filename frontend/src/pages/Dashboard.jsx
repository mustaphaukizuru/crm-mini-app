import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
         FunnelChart, Funnel, LabelList, PieChart, Pie, Cell, Legend } from 'recharts';
import { getStats } from '../api';

const STAGE_COLORS = {
  prospecting: '#3182ce',
  proposal:    '#805ad5',
  negotiation: '#e3a008',
  closed_won:  '#38a169',
  closed_lost: '#e53e3e',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getStats()
      .then(r => setStats(r.data))
      .catch(() => setError('Could not connect to backend. Is it running?'));
  }, []);

  if (error)  return <p style={{ color: '#e53e3e' }}>{error}</p>;
  if (!stats) return <p style={{ color: '#718096' }}>Loading...</p>;

  const contactData = [
    { name: 'Leads',     value: stats.contacts.leads,     fill: '#3182ce' },
    { name: 'Prospects', value: stats.contacts.prospects,  fill: '#805ad5' },
    { name: 'Customers', value: stats.contacts.customers,  fill: '#38a169' },
  ];
  const dealData = [
    { name: 'Open',     value: stats.deals.open, fill: '#3182ce' },
    { name: 'Won',      value: stats.deals.won,  fill: '#38a169' },
    { name: 'Lost',     value: stats.deals.lost, fill: '#e53e3e' },
  ];

  return (
    <div>
      <h1 style={s.title}>CRM Dashboard</h1>

      {/* Stat cards */}
      <div style={s.grid}>
        <StatCard label="Total Contacts"   value={stats.contacts.total}                        color="#3182ce" />
        <StatCard label="Pipeline Value"   value={`$${Number(stats.deals.pipeline_value).toLocaleString()}`} color="#805ad5" />
        <StatCard label="Deals Won"        value={stats.deals.won}                             color="#38a169" />
        <StatCard label="Revenue Won"      value={`$${Number(stats.deals.won_value).toLocaleString()}`}      color="#38a169" />
        <StatCard label="Emails Sent"      value={stats.emails.outbound}                       color="#e3a008" />
        <StatCard label="Emails Received"  value={stats.emails.inbound}                        color="#718096" />
      </div>

      {/* Charts */}
      <div style={s.charts}>
        <ChartBox title="Contacts by Status">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={contactData} dataKey="value" nameKey="name" outerRadius={62} label>
                {contactData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Legend /><Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartBox>
        <ChartBox title="Deal Status">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dealData} barSize={48}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {dealData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartBox>
        <ChartBox title="Email Activity">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={[
                { name: 'Outbound', value: stats.emails.outbound, fill: '#e3a008' },
                { name: 'Inbound',  value: stats.emails.inbound,  fill: '#3182ce' },
              ]} dataKey="value" nameKey="name" outerRadius={62} label>
                <Cell fill="#e3a008" /><Cell fill="#3182ce" />
              </Pie>
              <Legend /><Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ ...s.card, borderLeft: `4px solid ${color}` }}>
      <div style={s.cardLabel}>{label}</div>
      <div style={{ ...s.cardValue, color }}>{value}</div>
    </div>
  );
}
function ChartBox({ title, children }) {
  return (
    <div style={s.chartBox}>
      <h3 style={s.chartTitle}>{title}</h3>
      {children}
    </div>
  );
}

const s = {
  title:     { fontSize: 22, fontWeight: 600, marginBottom: 20, color: '#1a202c' },
  grid:      { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, marginBottom: 24 },
  card:      { background: '#f7fafc', borderRadius: 8, padding: '16px 20px', border: '1px solid #e2e8f0' },
  cardLabel: { fontSize: 12, color: '#718096', marginBottom: 6, fontWeight: 500 },
  cardValue: { fontSize: 28, fontWeight: 700 },
  charts:    { display: 'flex', gap: 16, flexWrap: 'wrap' },
  chartBox:  { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '16px 20px', flex: 1, minWidth: 260 },
  chartTitle:{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: '#2d3748' },
};
