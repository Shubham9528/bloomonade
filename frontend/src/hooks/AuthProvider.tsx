import { useCallback, useMemo, useState } from 'react';
import { AuthContext, type AuthContextType } from './useAuth';
import type { AuthUser } from '../utils/authLogic';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const login = useCallback((user: AuthUser) => {
    setUser(user);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const isAuthenticated = user !== null;

  const value: AuthContextType = useMemo(
    () => ({ user, login, logout }),
    [user, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <div data-testid="auth-is-authenticated" style={{ display: 'none' }}>
        {isAuthenticated}
      </div>
    </AuthContext.Provider>
  );
}
