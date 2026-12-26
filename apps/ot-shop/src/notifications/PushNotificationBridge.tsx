import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { PushPrePrompt } from '@/components/PushPrePrompt';
import { ensureAndroidChannel, routeFromNotificationData } from '@/notifications/push';
import { usePushPrompt } from '@/notifications/promptState';

export function PushNotificationBridge() {
  const router = useRouter();
  const prompt = usePushPrompt();

  useEffect(() => {
    void ensureAndroidChannel();
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      const route = routeFromNotificationData(
        response?.notification.request.content.data as
          Record<string, unknown> | undefined,
      );
      if (route) {
        router.push(route as '/seasonal');
      }
    });
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const route = routeFromNotificationData(
          response.notification.request.content.data as Record<string, unknown>,
        );
        if (route) {
          router.push(route as '/seasonal');
        }
      },
    );
    return () => subscription.remove();
  }, [router]);

  return <PushPrePrompt visible={prompt.visible} />;
}
