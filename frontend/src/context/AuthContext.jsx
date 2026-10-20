import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, setToken, getToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const token = getToken();

    // If there is no token saved, resolve loading immediately so protected routes redirect to login instantly
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    authApi.me()
      .then((result) => {
        if (active) setUser(result?.user || null);
      })
      .catch(() => {
        setToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleAuthChange = () => {
      if (!getToken() && active) {
        setUser(null);
      }
    };
    window.addEventListener('sbts:auth-change', handleAuthChange);

    return () => {
      active = false;
      window.removeEventListener('sbts:auth-change', handleAuthChange);
    };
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
