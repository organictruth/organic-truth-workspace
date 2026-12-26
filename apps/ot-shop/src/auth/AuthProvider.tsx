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
import { shopperMessage } from '@/errors/shopperMessage';

type AuthContextValue = {
  session: CustomerSession | null;
  loading: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  createAccount: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  reportIncompleteSignIn: (message: string) => void;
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
        setError(shopperMessage(err, 'Unable to restore sign-in'));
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
      setError(shopperMessage(err, 'Sign-in failed'));
    }
  }, []);

  const createAccount = useCallback(async () => {
    setError(null);
    try {
      setSession(await auth.createAccount());
    } catch (err: unknown) {
      setError(shopperMessage(err, 'Account creation failed'));
    }
  }, []);

  const reportIncompleteSignIn = useCallback((message: string) => {
    setError(message);
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    try {
      await auth.signOut();
      setSession(null);
    } catch (err: unknown) {
      setError(shopperMessage(err, 'Sign-out failed'));
    }
  }, []);

  const value = useMemo(
    () => ({
      session,
      loading,
      error,
      signIn,
      createAccount,
      signOut,
      refresh,
      reportIncompleteSignIn,
    }),
    [
      createAccount,
      error,
      loading,
      refresh,
      reportIncompleteSignIn,
      session,
      signIn,
      signOut,
    ],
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
