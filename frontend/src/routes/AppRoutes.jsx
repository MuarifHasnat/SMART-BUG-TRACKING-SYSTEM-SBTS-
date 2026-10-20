import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { member1Routes } from './modules/member1.routes';
import { member2Routes } from './modules/member2.routes';
import { member3Routes } from './modules/member3.routes';
import ProtectedRoute from './ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import AppLayout from '../components/layout/AppLayout';

import ErrorBoundary from '../components/common/ErrorBoundary';

export default function AppRoutes() {
  const routes = [
    ...(member1Routes || []),
    ...(member2Routes || []),
    ...(member3Routes || []),
  ];

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/board" replace />} />
          {routes.map((route, idx) => {
            const isAuthPage = ['/login', '/register'].includes(route.path);
            return (
              <Route
                key={idx}
                path={route.path}
                element={
                  <ErrorBoundary>
                    {isAuthPage ? (
                      route.element
                    ) : (
                      <ProtectedRoute>
                        <AppLayout>{route.element}</AppLayout>
                      </ProtectedRoute>
                    )}
                  </ErrorBoundary>
                }
              />
            );
          })}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-50">
                <div className="text-4xl font-black text-indigo-600 mb-2">404</div>
                <h2 className="text-lg font-bold text-slate-800">Page Not Found</h2>
                <p className="text-xs text-slate-500 mt-1 mb-4">The route you requested does not exist in this workspace.</p>
                <a href="/board" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition">Return to Board</a>
              </div>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
