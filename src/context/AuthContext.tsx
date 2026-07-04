// ─────────────────────────────────────────────────────────────────────────────
//  src/context/AuthContext.tsx
//  Global auth state: user, token, login/logout
// ─────────────────────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import api from '../lib/api';

interface EmployeeProfile {
  _id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  department: string;
  jobTitle: string;
  avatar?: string;
}

interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'employee';
  employee: EmployeeProfile | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Rehydrate from localStorage on mount
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [accessToken, setAccessToken] = useState<string | null>(
    () => localStorage.getItem('accessToken')
  );
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const { accessToken: token, user: userData } = data.data;

      localStorage.setItem('accessToken', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setAccessToken(token);
      setUser(userData);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore logout errors — clear local state regardless
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setAccessToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
