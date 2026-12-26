import { requireOptionalNativeModule } from 'expo-modules-core';

type OtPendingLinkModule = {
  consumePendingUrl: () => string | null;
};

export default requireOptionalNativeModule<OtPendingLinkModule>('OtPendingLink');
