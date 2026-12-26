import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { authReturnExpected, incompleteSignInMessage } from '@/auth/callbackReturn';

export default function CallbackScreen() {
  const router = useRouter();
  const { reportIncompleteSignIn } = useAuth();

  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
    const message = incompleteSignInMessage(authReturnExpected());
    if (message) {
      reportIncompleteSignIn(message);
    }
    router.replace('/account');
  }, [reportIncompleteSignIn, router]);

  return <View testID="auth-callback" />;
}
