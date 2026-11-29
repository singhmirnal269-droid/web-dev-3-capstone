const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
let token = null;
export const setToken = value => { token = value; };
export const getToken = () => token;
export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
  let response = await fetch(`${API}${path}`, { ...options, headers, credentials: 'include' });
  if (response.status === 401 && !path.includes('/auth/')) {
    const refresh = await fetch(`${API}/auth/refresh`, { method: 'POST', credentials: 'include' });
    if (refresh.ok) { const data = await refresh.json(); setToken(data.accessToken); headers.Authorization = `Bearer ${data.accessToken}`; response = await fetch(`${API}${path}`, { ...options, headers, credentials: 'include' }); }
  }
  const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Request failed'); return data;
}
