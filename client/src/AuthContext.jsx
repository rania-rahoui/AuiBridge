import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('auib_token')) return setLoading(false);
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => localStorage.removeItem('auib_token'))
      .finally(() => setLoading(false));
  }, []);

  const setSession = ({ token, user }) => {
    localStorage.setItem('auib_token', token);
    setUser(user);
    return user;
  };

  const login = async (email, password) => setSession(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (form) => setSession(await api('/auth/register', { method: 'POST', body: form }));
  const logout = () => {
    localStorage.removeItem('auib_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, setSession }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
