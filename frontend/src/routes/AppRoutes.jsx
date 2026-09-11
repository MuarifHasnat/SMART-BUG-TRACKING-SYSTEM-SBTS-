import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { member1Routes } from './modules/member1.routes';
import { member2Routes } from './modules/member2.routes';
import { member3Routes } from './modules/member3.routes';

export default function AppRoutes() {
  const routes = [
    ...(member1Routes || []),
    ...(member2Routes || []),
    ...(member3Routes || []),
  ];

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/board" replace />} />
        {routes.map((route, idx) => (
          <Route key={idx} path={route.path} element={route.element} />
        ))}
        <Route path="*" element={<div className="p-8 text-center text-gray-500">404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}