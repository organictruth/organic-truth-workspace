export type CheckoutAdapter = {
  present: (checkoutUrl: string) => Promise<void>;
};
