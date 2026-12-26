const NATIVE_ERROR =
  /setValueWithKeyAsync|getValueWithKeyAsync|deleteValueWithKeyAsync|entitlement|SecureStore|Calling the '|NSError|Exception in HostFunction/i;

export function shopperMessage(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message.trim() : '';
  if (!raw || NATIVE_ERROR.test(raw) || raw.length > 160) {
    return fallback;
  }
  return raw;
}
