import {
  canShowAcceleratedCheckoutButtons,
  checkoutPaymentPath,
} from '@/checkout/acceleratedCheckout';

describe('accelerated checkout platform gate', () => {
  it('allows Shop Pay and Apple Pay buttons on iOS only', () => {
    expect(canShowAcceleratedCheckoutButtons('ios')).toBe(true);
    expect(canShowAcceleratedCheckoutButtons('android')).toBe(false);
    expect(canShowAcceleratedCheckoutButtons('web')).toBe(false);
    expect(canShowAcceleratedCheckoutButtons('ios', true)).toBe(false);
  });

  it('keeps Android payment inside the checkout sheet', () => {
    expect(checkoutPaymentPath('ios')).toBe('ios-accelerated-or-sheet');
    expect(checkoutPaymentPath('android')).toBe('android-checkout-sheet');
    expect(checkoutPaymentPath('web')).toBe('web-checkout');
  });
});
