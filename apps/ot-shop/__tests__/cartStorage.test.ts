import * as SecureStore from 'expo-secure-store';

import { loadCartId, saveCartId } from '@/cart/storage';
import { shopperMessage } from '@/errors/shopperMessage';

describe('cart storage', () => {
  it('keeps going when SecureStore rejects a write', async () => {
    jest
      .mocked(SecureStore.setItemAsync)
      .mockRejectedValueOnce(
        new Error(
          "Calling the 'setValueWithKeyAsync' function has failed. A required entitlement is not present.",
        ),
      );

    await expect(saveCartId('gid://shopify/Cart/1')).resolves.toBeUndefined();
    await expect(loadCartId()).resolves.toBe('gid://shopify/Cart/1');
  });

  it('hides raw native errors from shoppers', () => {
    expect(
      shopperMessage(
        new Error(
          "Calling the 'setValueWithKeyAsync' function has failed. A required entitlement is not present.",
        ),
        'Unable to load the bag',
      ),
    ).toBe('Unable to load the bag');
  });
});
