import { PushPrePrompt } from '@/components/PushPrePrompt';
import { usePushPrompt } from '@/notifications/promptState';

export function PushNotificationBridge() {
  const prompt = usePushPrompt();
  return <PushPrePrompt visible={prompt.visible} />;
}
