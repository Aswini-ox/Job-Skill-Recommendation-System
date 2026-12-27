import React from 'react';
import PublicNavbar from './PublicNavbar';
import AuthenticatedNavbar from './AuthenticatedNavbar';
import { useAuth } from '../context/AuthContext';

/**
 * Navbar Orchestrator
 * Switches dynamically between PublicNavbar (Phase 5) and AuthenticatedNavbar (Phase 6)
 */
export default function Navbar({ healthStatus, savedCount = 0 }) {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <AuthenticatedNavbar healthStatus={healthStatus} savedCount={savedCount} />;
  }

  return <PublicNavbar healthStatus={healthStatus} />;
}
