import { formatPrice } from '@/money/formatPrice';

describe('formatPrice', () => {
  it('formats USD amounts', () => {
    expect(formatPrice('68.00', 'USD')).toBe('$68.00');
    expect(formatPrice(24, 'USD')).toBe('$24.00');
  });

  it('returns an empty string for invalid amounts', () => {
    expect(formatPrice('not-a-price', 'USD')).toBe('');
  });

  it('falls back when the currency code is unknown', () => {
    expect(formatPrice('10', 'NOTREAL')).toBe('10.00 NOTREAL');
  });
});
