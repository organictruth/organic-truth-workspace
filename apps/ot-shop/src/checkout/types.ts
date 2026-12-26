export type CheckoutHandlers = {
  onCompleted?: () => void;
  onCanceled?: () => void;
  onFailed?: (message: string) => void;
};

export type CheckoutAdapter = {
  preload: (checkoutUrl: string) => void;
  present: (checkoutUrl: string, handlers?: CheckoutHandlers) => Promise<void>;
};
