import React, { createContext, useContext, useEffect, useState } from 'react';

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const [echo, setEcho] = useState(null);

  useEffect(() => {
    // Only connect if Reverb/Pusher key exists
    if (!import.meta.env.VITE_REVERB_APP_KEY) {
      return;
    }

    import('laravel-echo').then(({ default: Echo }) => {
      import('pusher-js').then(({ default: Pusher }) => {
        window.Pusher = Pusher;
        const echoInstance = new Echo({
          broadcaster: 'reverb',
          key: import.meta.env.VITE_REVERB_APP_KEY,
          wsHost: window.location.hostname,
          wsPort: 8080,
          forceTLS: false,
          enabledTransports: ['ws', 'wss'],
        });
        setEcho(echoInstance);
      });
    });
  }, []);

  return (
    <WebSocketContext.Provider value={echo}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);