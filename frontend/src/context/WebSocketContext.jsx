import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiUrl, getToken } from '../services/api';

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const [echo, setEcho] = useState(null);

  useEffect(() => {
    if (!import.meta.env.VITE_REVERB_APP_KEY) return undefined;
    let disposed = false;
    let instance = null;
    const connect = async () => {
      const [{ default: Echo }, { default: Pusher }] = await Promise.all([import('laravel-echo'), import('pusher-js')]);
      if (disposed) return;
      instance?.disconnect();
      window.Pusher = Pusher;
      instance = new Echo({
        broadcaster: 'reverb',
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
        wsPort: Number(import.meta.env.VITE_REVERB_PORT || 8080),
        wssPort: Number(import.meta.env.VITE_REVERB_PORT || 443),
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: apiUrl('/api/broadcasting/auth'),
        auth: { headers: { Authorization: `Bearer ${getToken() || ''}`, Accept: 'application/json' } },
      });
      setEcho(instance);
    };
    const onAuthChange = () => { connect(); };
    window.addEventListener('sbts:auth-change', onAuthChange);
    connect();
    return () => {
      disposed = true;
      window.removeEventListener('sbts:auth-change', onAuthChange);
      instance?.disconnect();
    };
  }, []);

  return (
    <WebSocketContext.Provider value={echo}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);
