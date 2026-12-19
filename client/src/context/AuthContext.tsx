// AuthContext.tsx — Global authentication state.
//
// On mount, calls GET /api/auth/me to restore the session from the
// HTTP-only cookie. This means refreshing the page keeps the user logged in
// without storing anything in localStorage.

import { createContext, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getMe, loginUser, logoutUser, registerUser } from '../services/authService';
import type { AuthContextType, LoginInput, RegisterInput, User } from '../types/auth';

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // true during initial session check

  // ── Restore session on page load ───────────────────────────────────────────
  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getMe();
      setUser(currentUser);
    } catch {
      // 401 means no valid cookie — user is not logged in, that is fine
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  // ── Auth actions ───────────────────────────────────────────────────────────
  const register = async (data: RegisterInput) => {
    const res = await registerUser(data);
    setUser(res.data.user);
  };

  const login = async (data: LoginInput) => {
    const res = await loginUser(data);
    setUser(res.data.user);
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        register,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
