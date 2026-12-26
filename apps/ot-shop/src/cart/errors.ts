export function cartErrorMessage(
  userErrors: { message?: string | null }[] | null | undefined,
  fallback: string,
): string {
  const message = userErrors?.find((error) => error.message)?.message;
  return message || fallback;
}

export function warningMessages(
  warnings: { message?: string | null }[] | null | undefined,
): string[] {
  return (warnings ?? []).map((warning) => warning.message?.trim() ?? '').filter(Boolean);
}
