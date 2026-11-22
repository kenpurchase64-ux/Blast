import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch, clearAuthToken, setAuthToken } from '../config/api';

export interface AuthUser {
  id: string;
  email?: string;
  role?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (email: string, password: string, role: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const STORAGE_KEY = '@adventureshare/auth';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore a persisted session on app start.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved?.token && saved?.user) {
            setToken(saved.token);
            setUser(saved.user);
            setAuthToken(saved.token);
          }
        }
      } catch (e) {
        console.warn('Auth session restore failed:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
    setAuthToken(nextToken);
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ token: nextToken, user: nextUser }),
      );
    } catch (e) {
      console.warn('Auth session persist failed:', e);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiFetch<{ access_token: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await persist(res.access_token, res.user);
      return res.user;
    },
    [persist],
  );

  const register = useCallback(
    async (email: string, password: string, role: string) => {
      // The backend creates a confirmed Supabase Auth user + a matching
      // profiles row with the requested role, then we log in immediately.
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, role }),
      });
      return login(email, password);
    },
    [login],
  );

  const logout = useCallback(async () => {
    setUser(null);
    setToken(null);
    clearAuthToken();
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // best-effort
    }
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
};
