import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';
const TOKEN_KEY = 'crm-token';

const http = axios.create();
if (process.env.REACT_APP_DEMO === 'true') {
  http.defaults.adapter = require('./demo').default;
}

// Session storage: closing the tab signs you out on this device.
export const isSignedIn = () => Boolean(sessionStorage.getItem(TOKEN_KEY));

http.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && isSignedIn()) {
    sessionStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event('crm-signed-out'));
  }
  return Promise.reject(error);
});

export const signIn = async (username, password) => {
  const { data } = await http.post(`${BASE}/auth/login/`, { username, password });
  sessionStorage.setItem(TOKEN_KEY, data.token);
};

export const signOut = async () => {
  try {
    await http.post(`${BASE}/auth/logout/`);
  } finally {
    sessionStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event('crm-signed-out'));
  }
};

export const getStats      = ()        => http.get(`${BASE}/stats/`);

export const getContacts   = (params)  => http.get(`${BASE}/contacts/`, { params });
export const getContact    = (id)      => http.get(`${BASE}/contacts/${id}/`);
export const addContact    = (d)       => http.post(`${BASE}/contacts/`, d);
export const updateContact = (id, d)   => http.patch(`${BASE}/contacts/${id}/`, d);
export const deleteContact = (id)      => http.delete(`${BASE}/contacts/${id}/`);

export const getDeals      = (params)  => http.get(`${BASE}/deals/`, { params });
export const addDeal       = (d)       => http.post(`${BASE}/deals/`, d);
export const updateDeal    = (id, d)   => http.patch(`${BASE}/deals/${id}/`, d);
export const deleteDeal    = (id)      => http.delete(`${BASE}/deals/${id}/`);

export const getEmails     = (params)  => http.get(`${BASE}/emaillogs/`, { params });
export const addEmail      = (d)       => http.post(`${BASE}/emaillogs/`, d);
export const deleteEmail   = (id)      => http.delete(`${BASE}/emaillogs/${id}/`);
