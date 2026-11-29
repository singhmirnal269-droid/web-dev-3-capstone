import { createContext, useContext, useEffect, useState } from 'react';
import { api, setToken } from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true);
  useEffect(() => { api('/auth/refresh', { method: 'POST' }).then(d => { setToken(d.accessToken); setUser(d.user); }).catch(() => {}).finally(() => setLoading(false)); }, []);
  const login = async (email, password) => { const d = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); setToken(d.accessToken); setUser(d.user); };
  const register = async form => { const d = await api('/auth/register', { method: 'POST', body: JSON.stringify(form) }); setToken(d.accessToken); setUser(d.user); };
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { setToken(null); setUser(null); } };
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
