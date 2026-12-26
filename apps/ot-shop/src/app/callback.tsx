import * as WebBrowser from 'expo-web-browser';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { handleAuthCallback } from '@/auth/callbackReturn';
import { LOCKED_URL_SCHEME } from '@/config/identifiers';

export default function CallbackScreen() {
  const router = useRouter();
  const { reportIncompleteSignIn } = useAuth();
  const params = useLocalSearchParams<{ code?: string; state?: string }>();

  useEffect(() => {
    const query = new URLSearchParams();
    if (typeof params.code === 'string') {
      query.set('code', params.code);
    }
    if (typeof params.state === 'string') {
      query.set('state', params.state);
    }
    const suffix = query.toString();
    const url = `${LOCKED_URL_SCHEME}://callback${suffix ? `?${suffix}` : ''}`;
    const result = handleAuthCallback(url, () => {
      WebBrowser.maybeCompleteAuthSession();
    });
    if (result.message) {
      reportIncompleteSignIn(result.message);
    }
    router.replace('/account');
  }, [params.code, params.state, reportIncompleteSignIn, router]);

  return <View testID="auth-callback" />;
}
