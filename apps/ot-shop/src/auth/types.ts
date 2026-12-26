export type CustomerSession = {
  customerId: string;
  email: string;
  accessToken: string;
};

export type CustomerAccountAuth = {
  getSession: () => Promise<CustomerSession | null>;
  signIn: () => Promise<CustomerSession | null>;
  createAccount: () => Promise<CustomerSession | null>;
  signOut: () => Promise<void>;
};
