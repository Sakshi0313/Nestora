// useAuth.ts — Convenience hook to consume AuthContext.
// Throws a clear error if used outside AuthProvider so mistakes
// are caught during development rather than silently failing.

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
};
