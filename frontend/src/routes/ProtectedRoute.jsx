import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingPage from '../components/common/LoadingPage';

export default function ProtectedRoute({ children }) {
  const { authenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <LoadingPage
        message="Verifying workspace session…"
        subtext="Checking cryptographic session token and user permissions"
      />
    );
  }

  return authenticated ? children : <Navigate to="/login" replace state={{ from: location }} />;
}

