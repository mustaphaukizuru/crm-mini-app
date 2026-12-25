// Stands in for the Django API in the public demo, so it runs without a server.
// Used only when REACT_APP_DEMO=true. Data lives in memory and resets on reload.
const day = (n) => new Date(Date.now() + n * 864e5).toISOString();
const date = (n) => day(n).slice(0, 10);

const contacts = [
  ['Elena', 'Vargas', 'Northwind Clinics', 'Operations Lead', 'customer', 'Prefers calls before 10:00.'],
  ['Tomás', 'Herrera', 'Herrera Logistics', 'Founder', 'customer', 'Has 14 trucks and wants to grow to 20.'],
  ['Grace', 'Mwangi', 'Lakeside Schools', 'Principal', 'prospect', 'The board meets on the first Monday.'],
  ['Daniel', 'Okoro', 'Brightpath Training', 'Director', 'prospect', ''],
  ['Sofía', 'Luna', 'Luna Interiors', 'Owner', 'lead', 'Met at the design fair.'],
  ['Kenji', 'Mori', 'Mori Components', 'Purchasing', 'lead', ''],
  ['Amelia', 'Stone', 'Stone and Finch', 'Partner', 'customer', 'Pays within a week.'],
  ['Yusuf', 'Demir', 'Demir Textiles', 'Sales Manager', 'inactive', 'Asked to be contacted next year.'],
  ['Lucía', 'Campos', 'Campos Bakery', 'Owner', 'customer', 'Two shops, a third one is planned.'],
  ['Omar', 'Haddad', 'Haddad Dental', 'Administrator', 'lead', ''],
].map(([first_name, last_name, company, position, status, notes], i) => ({
  id: i + 1, first_name, last_name, company, position, status, notes,
  email: `contact${i + 1}@demo.example`, phone: '', created_at: day(i - 10),
}));

const deals = [
  [3, 'Enrollment system', 22000, 'negotiation', 6], [4, 'Course platform', 9800, 'proposal', 12],
  [1, 'Clinic reminders', 6400, 'negotiation', 17], [5, 'Online catalog', 4200, 'prospecting', 25],
  [10, 'Dental booking page', 5200, 'proposal', 31], [6, 'Supplier portal', 15300, 'prospecting', 44],
  [2, 'Driver app', 13600, 'prospecting', 58],
  [1, 'Patient booking portal', 18500, 'closed_won', -12], [9, 'Order page for two shops', 7200, 'closed_won', -38],
  [2, 'Fleet tracking dashboard', 12400, 'closed_won', -66], [7, 'Client area', 9600, 'closed_won', -74],
  [1, 'Website renewal', 5400, 'closed_won', -101], [7, 'Document archive', 8100, 'closed_won', -134],
  [8, 'Inventory sync', 6700, 'closed_lost', -35], [6, 'Warehouse labels', 3900, 'closed_lost', -80],
].map(([contact, title, value, stage, days], i) => ({
  id: i + 1, contact, title, value, stage, notes: '', close_date: date(days), created_at: day(i - 60),
}));

const emaillogs = [
  [3, 'inbound', 'Re: Enrollment system proposal', 'Hello,\n\nThe board liked the plan. Could we split it into two phases, with admissions first?\n\nGrace', 0],
  [1, 'inbound', 'Reminders by WhatsApp', 'Good morning,\n\nPatients keep asking for reminders by WhatsApp. Can that be part of the next stage?\n\nElena', -1],
  [4, 'outbound', 'Course platform estimate', 'Hello Daniel,\n\nHere is the estimate with both options. The second one includes certificates.\n\nI can explain it on a call this week.', -2],
  [10, 'outbound', 'Three questions about the booking page', 'Hello Omar,\n\nBefore I send the price: how many dentists work with you, which days do you open, and do patients pay online?', -3],
  [3, 'outbound', 'Enrollment system proposal', 'Hello Grace,\n\nAttached is the scope we discussed, with dates and the price for each part.', -4],
  [9, 'inbound', 'The new shop', 'Hi,\n\nWe signed the lease for the third shop. We will need it on the order page by March.\n\nLucía', -6],
  [2, 'outbound', 'Notes from our call', 'Hello Tomás,\n\nThese are the three screens we agreed on for the driver app.', -9],
].map(([contact, direction, subject, body, days], i) => ({ id: i + 1, contact, direction, subject, body, sent_at: day(days) }));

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
