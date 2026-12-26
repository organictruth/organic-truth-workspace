import {
  PUSH_TOKEN_METAFIELD_KEY,
  PUSH_TOKEN_METAFIELD_NAMESPACE,
  PUSH_TOKEN_METAFIELD_TYPE,
} from '@/notifications/push';
import {
  WISHLIST_METAFIELD_KEY,
  WISHLIST_METAFIELD_NAMESPACE,
  WISHLIST_METAFIELD_TYPE,
} from '@/wishlist/wishlistSync';

describe('customer metafield contract', () => {
  it('matches the live organic_truth wishlist and push token definitions', () => {
    expect(WISHLIST_METAFIELD_NAMESPACE).toBe('organic_truth');
    expect(WISHLIST_METAFIELD_KEY).toBe('wishlist');
    expect(WISHLIST_METAFIELD_TYPE).toBe('json');
    expect(PUSH_TOKEN_METAFIELD_NAMESPACE).toBe('organic_truth');
    expect(PUSH_TOKEN_METAFIELD_KEY).toBe('push_token');
    expect(PUSH_TOKEN_METAFIELD_TYPE).toBe('single_line_text_field');
  });
});
