import React, { createContext, useContext, useEffect, useState } from 'react';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const [echo, setEcho] = useState(null);

  useEffect(() => {
    const echoInstance = new Echo({
      broadcaster: 'reverb', // or 'pusher'
      key: import.meta.env.VITE_REVERB_APP_KEY || 'app-key',
      wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
      wsPort: import.meta.env.VITE_REVERB_PORT || 8080,
      wssPort: import.meta.env.VITE_REVERB_PORT || 8080,
      forceTLS: false,
      enabledTransports: ['ws', 'wss'],
    });

    setEcho(echoInstance);

    return () => {
      echoInstance.disconnect();
    };
  }, []);

  return (
    <WebSocketContext.Provider value={echo}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);