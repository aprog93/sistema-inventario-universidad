'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService, type AuthenticatedUser } from '@/lib/api';
import { clearStoredAuth, getStoredSession, getStoredUser, setStoredSession, setStoredUser } from '@/lib/auth/storage';

interface AuthContextValue {
  user: AuthenticatedUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const session = getStoredSession();
    if (!session?.access_token) {
      setUser(null);
      return;
    }

    const me = await authService.me();
    setStoredUser(me);
    setUser(me);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await authService.login(email, password);
    setStoredSession(session);
    const me = await authService.me();
    setStoredUser(me);
    setUser(me);
  }, []);

  const logout = useCallback(async () => {
    const session = getStoredSession();
    try {
      if (session?.refresh_token) {
        await authService.logout(session.refresh_token);
      }
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const cachedUser = getStoredUser();
        if (cachedUser) {
          setUser(cachedUser);
        }

        const session = getStoredSession();
        if (session?.access_token) {
          await refreshUser();
        } else {
          setUser(null);
        }
      } catch {
        clearStoredAuth();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, [refreshUser]);

  const value = useMemo<AuthContextValue>(() => ({ user, loading, login, logout, refreshUser }), [user, loading, login, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
