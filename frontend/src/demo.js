// Stands in for the Django API in the public demo, so it runs without a server.
// Used only when REACT_APP_DEMO=true. Data lives in memory and resets on reload.
const day = (n) => new Date(Date.now() + n * 864e5).toISOString();
const date = (n) => day(n).slice(0, 10);

const contacts = [
  ['Elena', 'Vargas', 'Northwind Clinics', 'Operations Lead', 'customer'],
  ['Tomás', 'Herrera', 'Herrera Logistics', 'Founder', 'customer'],
  ['Grace', 'Mwangi', 'Lakeside Schools', 'Principal', 'prospect'],
  ['Daniel', 'Okoro', 'Brightpath Training', 'Director', 'prospect'],
  ['Sofía', 'Luna', 'Luna Interiors', 'Owner', 'lead'],
  ['Kenji', 'Mori', 'Mori Components', 'Purchasing', 'lead'],
].map(([first_name, last_name, company, position, status], i) => ({
  id: i + 1, first_name, last_name, company, position, status,
  email: `contact${i + 1}@demo.example`, phone: '', notes: '', created_at: day(i - 6),
}));

const deals = [
  [1, 'Patient booking portal', 18500, 'closed_won', -20],
  [2, 'Fleet tracking dashboard', 12400, 'closed_won', -8],
  [3, 'Enrollment system', 22000, 'negotiation', 14],
  [4, 'Course platform', 9800, 'proposal', 21],
  [5, 'Online catalog', 4200, 'prospecting', 40],
  [6, 'Inventory sync', 6700, 'closed_lost', -35],
].map(([contact, title, value, stage, days], i) => ({
  id: i + 1, contact, title, value, stage, notes: '', close_date: date(days), created_at: day(i - 6),
}));

const emaillogs = [
  [1, 'outbound', 'Launch checklist', 'The portal is ready for your team to review.'],
  [1, 'inbound', 'Re: Launch checklist', 'Looks good. We can go live on Monday.'],
  [3, 'outbound', 'Enrollment system proposal', 'Attached is the scope we discussed.'],
  [3, 'inbound', 'Re: Enrollment system proposal', 'Could we split this into two phases?'],
].map(([contact, direction, subject, body], i) => ({
  id: i + 1, contact, direction, subject, body, sent_at: day(i - 4),
}));

const db = { contacts, deals, emaillogs };
let nextId = 100;

const nameOf = (c) => `${c.first_name} ${c.last_name}`;
const sum = (rows) => rows.reduce((total, d) => total + Number(d.value || 0), 0);

function present(table, row) {
  if (table === 'contacts') {
    const own = db.deals.filter((d) => d.contact === row.id);
    return { ...row, full_name: nameOf(row), deal_count: own.length, total_deal_value: sum(own) };
  }
  const contact = db.contacts.find((c) => c.id === Number(row.contact));
  return { ...row, contact_name: contact ? nameOf(contact) : undefined };
}

function stats() {
  const by = (rows, key, value) => rows.filter((r) => r[key] === value).length;
  const open = db.deals.filter((d) => !d.stage.startsWith('closed'));
  const won = db.deals.filter((d) => d.stage === 'closed_won');
  return {
    contacts: { total: db.contacts.length, leads: by(db.contacts, 'status', 'lead'), prospects: by(db.contacts, 'status', 'prospect'), customers: by(db.contacts, 'status', 'customer') },
    deals: { total: db.deals.length, open: open.length, won: won.length, lost: by(db.deals, 'stage', 'closed_lost'), pipeline_value: sum(open), won_value: sum(won) },
    emails: { total: db.emaillogs.length, outbound: by(db.emaillogs, 'direction', 'outbound'), inbound: by(db.emaillogs, 'direction', 'inbound') },
  };
}

function matches(table, row, { search, status, stage, contact } = {}) {
  if (status && row.status !== status) return false;
  if (stage && row.stage !== stage) return false;
  if (contact && row.contact !== Number(contact)) return false;
  if (!search) return true;
  return ['first_name', 'last_name', 'company', 'email'].some((k) => (row[k] || '').toLowerCase().includes(search.toLowerCase()));
}

export default async function demoAdapter(config) {
  const reply = (data, status = 200) => ({ data, status, statusText: '', headers: {}, config });
  const [table, id] = config.url.split('/api/')[1].split('/').filter(Boolean);
  if (table === 'auth') return reply({ token: 'demo' });
  if (table === 'stats') return reply(stats());

  const body = config.data ? JSON.parse(config.data) : {};
  if ('contact' in body) body.contact = body.contact ? Number(body.contact) : null;
  const rows = db[table];
  switch (config.method) {
    case 'post': {
      const now = new Date().toISOString();
      const row = { ...body, id: nextId++, created_at: now, sent_at: now };
      rows.unshift(row);
      return reply(present(table, row), 201);
    }
    case 'patch':
      return reply(present(table, Object.assign(rows.find((r) => r.id === Number(id)), body)));
    case 'delete':
      db[table] = rows.filter((r) => r.id !== Number(id));
      if (table === 'contacts') {
        db.deals = db.deals.filter((d) => d.contact !== Number(id));
        db.emaillogs = db.emaillogs.filter((e) => e.contact !== Number(id));
      }
      return reply(null, 204);
    default:
      return reply(rows.filter((r) => matches(table, r, config.params)).map((r) => present(table, r)));
  }
}
