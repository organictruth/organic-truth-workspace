import type { CustomerAccountAuth, CustomerSession } from '@/auth/types';

export function createStubCustomerAccountAuth(): CustomerAccountAuth {
  return {
    async getSession() {
      return null;
    },
    async signIn() {
      return null;
    },
    async createAccount() {
      return null;
    },
    async signOut() {
      return;
    },
  };
}

export function isSignedIn(session: CustomerSession | null): boolean {
  return session !== null;
}
