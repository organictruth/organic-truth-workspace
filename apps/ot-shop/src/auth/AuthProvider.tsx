import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { createCustomerAccountAuth } from '@/auth/customerAccountAuth';
import type { CustomerSession } from '@/auth/types';

type AuthContextValue = {
  session: CustomerSession | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  createAccount: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const auth = createCustomerAccountAuth();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    return auth
      .getSession()
      .then((next) => {
        setSession(next);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to restore sign-in');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback(async () => {
    setError(null);
    try {
      setSession(await auth.signIn());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    }
  }, []);

  const createAccount = useCallback(async () => {
    setError(null);
    try {
      setSession(await auth.createAccount());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Account creation failed');
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    try {
      await auth.signOut();
      setSession(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-out failed');
    }
  }, []);

  const value = useMemo(
    () => ({ session, loading, error, signIn, createAccount, signOut, refresh }),
    [createAccount, error, loading, refresh, session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
