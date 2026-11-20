import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, setToken, getToken, apiUrl } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem('auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => {
    const token = getToken();
    const saved = window.localStorage.getItem('auth_user');
    return Boolean(token && !saved);
  });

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
        if (active && result?.user) {
          setUser(result.user);
          window.localStorage.setItem('auth_user', JSON.stringify(result.user));
        }
      })
      .catch((err) => {
        // Only wipe the session if backend explicitly reports 401 Unauthorized
        if (err?.status === 401) {
          setToken(null);
          window.localStorage.removeItem('auth_user');
          if (active) setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleAuthChange = () => {
      const currentToken = getToken();
      if (!currentToken && active) {
        setUser(null);
      } else if (currentToken && active) {
        try {
          const saved = window.localStorage.getItem('auth_user');
          if (saved) setUser(JSON.parse(saved));
        } catch {}
      }
    };
    window.addEventListener('sbts:auth-change', handleAuthChange);

    return () => {
      active = false;
      window.removeEventListener('sbts:auth-change', handleAuthChange);
    };
  }, []);

  useEffect(() => {
    if (!user || !getToken()) return undefined;

    const sendHeartbeat = () => {
      if (document.visibilityState === 'visible') {
        fetch(apiUrl('/api/auth/heartbeat'), {
          method: 'POST',
          headers: { Accept: 'application/json', Authorization: `Bearer ${getToken()}` },
        }).catch(() => {});
      }
    };

    sendHeartbeat();
    const interval = window.setInterval(sendHeartbeat, 60_000);
    document.addEventListener('visibilitychange', sendHeartbeat);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', sendHeartbeat);
    };
  }, [user]);

  const login = useCallback(async ({ remember = true, ...credentials }) => {
    const result = await authApi.login(credentials);
    setToken(result.token, remember);
    setUser(result.user);
    if (result.user) {
      window.localStorage.setItem('auth_user', JSON.stringify(result.user));
    }
    return result.user;
  }, []);

  const loginWithToken = useCallback(async (token) => {
    setToken(token);
    try {
      const result = await authApi.me();
      setUser(result.user);
      window.localStorage.setItem('auth_user', JSON.stringify(result.user));
      return result.user;
    } catch (error) {
      setToken(null);
      throw error;
    }
  }, []);

  const register = useCallback(async (formData) => {
    const res = await fetch(apiUrl('/api/auth/register'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Registration failed.');
    }
    setToken(data.token);
    setUser(data.user);
    if (data.user) {
      window.localStorage.setItem('auth_user', JSON.stringify(data.user));
    }
    return data;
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

  const value = useMemo(
    () => ({ user, loading, login, loginWithToken, register, logout, authenticated: Boolean(user) }),
    [user, loading, login, loginWithToken, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
