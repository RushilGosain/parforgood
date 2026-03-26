import { supabase } from './supabase';
const BASE = '/api';
async function request(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;
  const res = await fetch(`${BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed: ${res.status}`);
  return json;
}
export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
  scores: { list: () => api.get('/scores'), add: (d) => api.post('/scores', d), update: (id, d) => api.patch(`/scores/${id}`, d), remove: (id) => api.delete(`/scores/${id}`) },
  subscriptions: { my: () => api.get('/subscriptions/my'), checkout: (d) => api.post('/subscriptions/checkout', d), portal: () => api.post('/subscriptions/portal'), updateCharity: (d) => api.patch('/subscriptions/charity', d) },
  draws: { list: () => api.get('/draws'), upcoming: () => api.get('/draws/upcoming'), myEntry: (id) => api.get(`/draws/${id}/my-entry`), adminAll: () => api.get('/draws/admin/all'), create: (d) => api.post('/draws', d), simulate: (id, d) => api.post(`/draws/${id}/simulate`, d), publish: (id, d) => api.post(`/draws/${id}/publish`, d), update: (id, d) => api.patch(`/draws/${id}`, d) },
  charities: { list: (p={}) => api.get(`/charities?${new URLSearchParams(p)}`), get: (slug) => api.get(`/charities/${slug}`), create: (d) => api.post('/charities', d), update: (id, d) => api.patch(`/charities/${id}`, d), delete: (id) => api.delete(`/charities/${id}`) },
  winners: { my: () => api.get('/winners/my'), proof: (id, d) => api.post(`/winners/${id}/proof`, d), adminAll: (s) => api.get(`/winners/admin/all${s ? `?status=${s}` : ''}`), verify: (id, d) => api.patch(`/winners/${id}/verify`, d), pay: (id) => api.patch(`/winners/${id}/pay`) },
  admin: { summary: () => api.get('/admin/summary'), users: (p={}) => api.get(`/admin/users?${new URLSearchParams(p)}`), user: (id) => api.get(`/admin/users/${id}`), updateUser: (id, d) => api.patch(`/admin/users/${id}`, d), addScore: (uid, d) => api.post(`/admin/users/${uid}/scores`, d), charityReport: () => api.get('/admin/charity-report'), revenue: () => api.get('/admin/revenue') },
};
