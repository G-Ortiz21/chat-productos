import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import { container } from '@/shared/di/container';

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AppUser>;
  signUp: (email: string, password: string, name: string, role: UserRole) => Promise<AppUser>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    // Sesión existente al montar.
    container.getCurrentUser
      .execute()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // Cambios de sesión en tiempo real; se limpia al desmontar.
    const unsubscribe = container.observeAuthState.execute((next) => {
      if (active) {
        setUser(next);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    signIn: async (email, password) => {
      const signed = await container.signIn.execute(email, password);
      setUser(signed);
      return signed;
    },
    signUp: async (email, password, name, role) => {
      const created = await container.signUp.execute(email, password, name, role);
      setUser(created);
      return created;
    },
    signOut: async () => {
      await container.signOut.execute();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider.');
  }
  return context;
}
