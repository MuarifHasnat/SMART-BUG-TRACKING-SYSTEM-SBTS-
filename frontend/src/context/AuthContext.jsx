import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authApi.me().then((result) => {
      if (active) setUser(result.user);
    }).catch(() => {
      setToken(null);
      if (active) setUser(null);
    }).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      authApi.logout().catch(() => {});
    } catch {
      /* Clear local auth even if the server is unreachable. */
    } finally {
      setToken(null);
      window.localStorage.removeItem('sbts_token');
      window.localStorage.removeItem('auth_token');
      window.localStorage.removeItem('token');
      window.localStorage.removeItem('auth_user');
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout, authenticated: Boolean(user) }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
