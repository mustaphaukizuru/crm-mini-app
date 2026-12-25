import { useCallback, useEffect, useState } from 'react';
import { getContacts, getDeals, getEmails } from './api';

// Contacts, deals and emails load together because every page links them.
export default function useData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    try {
      const [contacts, deals, emails] = await Promise.all([getContacts(), getDeals(), getEmails()]);
      setData({ contacts: contacts.data, deals: deals.data, emails: emails.data });
      setError(false);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { data, error, load };
}
