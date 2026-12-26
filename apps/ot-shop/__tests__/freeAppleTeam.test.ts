import { canShowAcceleratedCheckoutButtons } from '@/checkout/acceleratedCheckout';

describe('free Apple team checkout', () => {
  it('hides wallet buttons on a free Apple team build', () => {
    expect(canShowAcceleratedCheckoutButtons('ios', true)).toBe(false);
    expect(canShowAcceleratedCheckoutButtons('ios', false)).toBe(true);
  });
});
