import { isRetryableStatus, withRetry } from '@/net/retry';
import { scrubSentryEvent } from '@/monitoring/scrub';

describe('retry and privacy scrubbing', () => {
  it('retries a failing call and then succeeds', async () => {
    let calls = 0;
    const result = await withRetry(
      async () => {
        calls += 1;
        if (calls < 3) {
          throw new Error('temporary');
        }
        return 'ok';
      },
      { attempts: 3, baseDelayMs: 1, sleep: async () => undefined },
    );
    expect(result).toBe('ok');
    expect(calls).toBe(3);
  });

  it('treats 429 and 5xx as retryable', () => {
    expect(isRetryableStatus(429)).toBe(true);
    expect(isRetryableStatus(503)).toBe(true);
    expect(isRetryableStatus(404)).toBe(false);
  });

  it('strips user identity and sensitive headers before send', () => {
    const scrubbed = scrubSentryEvent({
      type: undefined,
      user: { email: 'shopper@example.com', id: '1' },
      request: { headers: { Authorization: 'secret-token', Accept: 'application/json' } },
    });
    expect(scrubbed?.user?.email).toBeUndefined();
    expect(scrubbed?.request?.headers?.Authorization).toBe('[redacted]');
    expect(scrubbed?.request?.headers?.Accept).toBe('application/json');
  });
});
