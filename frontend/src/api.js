import axios from 'axios';

const BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

export const getStats      = ()        => axios.get(`${BASE}/stats/`);

export const getContacts   = (params)  => axios.get(`${BASE}/contacts/`, { params });
export const getContact    = (id)      => axios.get(`${BASE}/contacts/${id}/`);
export const addContact    = (d)       => axios.post(`${BASE}/contacts/`, d);
export const updateContact = (id, d)   => axios.patch(`${BASE}/contacts/${id}/`, d);
export const deleteContact = (id)      => axios.delete(`${BASE}/contacts/${id}/`);

export const getDeals      = (params)  => axios.get(`${BASE}/deals/`, { params });
export const addDeal       = (d)       => axios.post(`${BASE}/deals/`, d);
export const updateDeal    = (id, d)   => axios.patch(`${BASE}/deals/${id}/`, d);
export const deleteDeal    = (id)      => axios.delete(`${BASE}/deals/${id}/`);

export const getEmails     = (params)  => axios.get(`${BASE}/emaillogs/`, { params });
export const addEmail      = (d)       => axios.post(`${BASE}/emaillogs/`, d);
export const deleteEmail   = (id)      => axios.delete(`${BASE}/emaillogs/${id}/`);
