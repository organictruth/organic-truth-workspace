import type { ExpoConfig } from 'expo/config';

const easBuild = process.env.EAS_BUILD === 'true' || process.env.EAS_BUILD === '1';
if (
  easBuild &&
  process.env.EAS_BUILD_PROFILE === 'production' &&
  !process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN?.trim()
) {
  throw new Error(
    'EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN is required for production builds so Storefront can read app_remote_config.',
  );
}

const AUTH_SCHEME = 'shop.81841127734.app';

const config: ExpoConfig = {
  name: 'Organic Truth',
  slug: 'ot-shop',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/brand/app-icon-ivory.png',
  scheme: AUTH_SCHEME,
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'shop.organictruth.app',
  },
  android: {
    package: 'shop.organictruth.app',
    scheme: AUTH_SCHEME,
    adaptiveIcon: {
      backgroundColor: '#FAF7F2',
      foregroundImage: './assets/brand/app-icon-foreground.png',
    },
    predictiveBackGestureEnabled: true,
    permissions: ['android.permission.POST_NOTIFICATIONS'],
    intentFilters: [
      {
        action: 'VIEW',
        category: ['BROWSABLE', 'DEFAULT'],
        data: [
          {
            scheme: AUTH_SCHEME,
            host: 'callback',
          },
          {
            scheme: AUTH_SCHEME,
            host: 'product',
          },
          {
            scheme: AUTH_SCHEME,
            host: 'collection',
          },
          {
            scheme: AUTH_SCHEME,
            host: 'seasonal',
          },
        ],
      },
    ],
  },
  web: {
    output: 'single',
    favicon: './assets/brand/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-notifications',
      {
        color: '#8A4526',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission:
          'Organic Truth uses the camera to scan product barcodes and open the matching piece.',
        microphonePermission: false,
        recordAudioAndroid: false,
        barcodeScannerEnabled: true,
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FAF7F2',
        image: './assets/brand/logo-gold-fire-o-900w.png',
        imageWidth: 220,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
