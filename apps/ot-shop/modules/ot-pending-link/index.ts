import { requireOptionalNativeModule } from 'expo-modules-core';

type OtPendingLinkModule = {
  peekPendingUrl: () => string | null;
  peekCallbackUrl: () => string | null;
  clearPendingUrl: () => void;
};

export default requireOptionalNativeModule<OtPendingLinkModule>('OtPendingLink');
