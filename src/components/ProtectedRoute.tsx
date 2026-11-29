import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const ProtectedRoute: React.FC<{ 
  children: React.ReactElement;
  requireCompleteProfile?: boolean;
}> = ({ children, requireCompleteProfile = true }) => {
  const { isAuthenticated, user, loadingAuth } = useApp();
  const location = useLocation();

  if (loadingAuth) {
    return null;
  }

  // 1. Must be logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Hard-gated Onboarding: if profile is not complete, redirect to /onboarding
  if (requireCompleteProfile && !user.profileComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};
