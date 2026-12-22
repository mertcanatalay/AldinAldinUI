import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { TOKEN_KEY, USER_KEY, USE_MOCK, clearSession, saveTokens } from '../api/axiosClient';
import { authService, type LoginPayload } from '../api/services/authService';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const readUser = (): User | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(readUser);

  const setUser = useCallback((u: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUserState(u);
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const { token, refreshToken, user: u } = await authService.login(payload);
      saveTokens(token, refreshToken);
      setUser(u);
      return u;
    },
    [setUser],
  );

  const logout = useCallback(() => {
    clearSession();
    setUserState(null);
  }, []);

  // Sayfa açılışında kayıtlı kullanıcıyı API'den tazele (rol / ad değişmiş olabilir)
  useEffect(() => {
    if (USE_MOCK || !localStorage.getItem(TOKEN_KEY)) return;
    authService.getMe().then(setUser).catch(() => undefined);
  }, [setUser]);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout, setUser }),
    [user, login, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  return ctx;
}
