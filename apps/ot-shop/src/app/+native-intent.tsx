import { callbackHref } from '@/auth/callbackReturn';

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    return callbackHref(path) ?? path;
  } catch {
    return '/account';
  }
}
