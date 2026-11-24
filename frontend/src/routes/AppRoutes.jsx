import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { member1Routes } from './modules/member1.routes';
import { member2Routes } from './modules/member2.routes';
import { member3Routes } from './modules/member3.routes';
import ProtectedRoute from './ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { ProjectProvider } from '../context/ProjectContext';
import AppLayout from '../components/layout/AppLayout';
import ErrorBoundary from '../components/common/ErrorBoundary';

export default function AppRoutes() {
  const allRoutes = [
    ...(member1Routes || []),
    ...(member2Routes || []),
    ...(member3Routes || []),
  ];

  const fullScreenPaths = [
    '/login',
    '/register',
    '/onboarding/project',
    '/create-project',
    '/projects/new',
    '/onboarding/team',
    '/landing',
    '/',
  ];
  const fullScreenRoutes = allRoutes.filter((r) => fullScreenPaths.includes(r.path));
  const workspaceRoutes = allRoutes.filter((r) => !fullScreenPaths.includes(r.path));

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <ProjectProvider>
          <Routes>
            {/* Public and Onboarding Full-Screen Routes */}
            {fullScreenRoutes.map((route, idx) => (
              <Route
                key={route.path || idx}
                path={route.path}
                element={<ErrorBoundary>{route.element}</ErrorBoundary>}
              />
            ))}

            {/* Persistent Workspace Layout Route (AppLayout & ProtectedRoute stay mounted on feature switch) */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {workspaceRoutes.map((route, idx) => (
                <Route
                  key={route.path || idx}
                  path={route.path}
                  element={<ErrorBoundary>{route.element}</ErrorBoundary>}
                />
              ))}
            </Route>

            {/* 404 Catch-All */}
            <Route
              path="*"
              element={
                <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-50">
                  <div className="text-4xl font-black text-indigo-600 mb-2">404</div>
                  <h2 className="text-lg font-bold text-slate-800">Page Not Found</h2>
                  <p className="text-xs text-slate-500 mt-1 mb-4">The route you requested does not exist in this workspace.</p>
                  <Link to="/board" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition">Return to Board</Link>
                </div>
              }
            />
          </Routes>
        </ProjectProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
