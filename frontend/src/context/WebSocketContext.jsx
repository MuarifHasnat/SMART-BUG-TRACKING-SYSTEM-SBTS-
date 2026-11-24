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

      const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
      const isLocalHost = ['127.0.0.1', 'localhost'].includes(import.meta.env.VITE_REVERB_HOST || (typeof window !== 'undefined' ? window.location.hostname : ''));
      // Browsers block unencrypted WS on HTTPS pages, and local IP has no SSL cert.
      if (isHttps && isLocalHost) {
        return;
      }

      window.Pusher = Pusher;
      const isSecure = (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https';
      const wsPort = Number(import.meta.env.VITE_REVERB_PORT || (isSecure ? 443 : 8080));
      instance = new Echo({
        broadcaster: 'reverb',
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
        wsPort: wsPort,
        wssPort: wsPort,
        forceTLS: isSecure,
        enabledTransports: isSecure ? ['wss'] : ['ws'],
        authEndpoint: apiUrl('/api/broadcasting/auth'),
        auth: { headers: { Authorization: `Bearer ${getToken() || ''}`, Accept: 'application/json' } },
      });
      // Graceful error listener to prevent uncaught browser console noise when server is offline
      if (instance?.connector?.pusher?.connection) {
        instance.connector.pusher.connection.bind('error', () => {
          // Handled gracefully during reconnection or offline mode
        });
      }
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
