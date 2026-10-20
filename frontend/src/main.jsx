import React from 'react';
import ReactDOM from 'react-dom/client';
import AppRoutes from './routes/AppRoutes';
import { WebSocketProvider } from './context/WebSocketContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <WebSocketProvider>
        <AppRoutes />
      </WebSocketProvider>
    </ErrorBoundary>
  </React.StrictMode>
);