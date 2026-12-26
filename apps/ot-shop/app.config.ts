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
const freeAppleTeam =
  process.env.OT_FREE_APPLE_TEAM === '1' ||
  process.env.EXPO_PUBLIC_OT_FREE_APPLE_TEAM === '1';

const config: ExpoConfig = {
  name: 'Organic Truth',
  slug: 'ot-shop',
  version: '0.6.12',
  orientation: 'portrait',
  icon: './assets/brand/ios-appstore-1024.png',
  scheme: AUTH_SCHEME,
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'shop.organictruth.app',
    buildNumber: '18',
    icon: './assets/brand/AppIcon.icon',
    associatedDomains: freeAppleTeam ? [] : undefined,
    infoPlist: {
      NSCameraUsageDescription:
        'Organic Truth uses the camera to scan product barcodes and open the matching piece.',
      NSUserNotificationsUsageDescription:
        'Organic Truth uses notifications for order updates, drops, and seasonal notes.',
    },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
      ],
    },
  },
  android: {
    package: 'shop.organictruth.app',
    versionCode: 18,
    scheme: AUTH_SCHEME,
    adaptiveIcon: {
      backgroundColor: '#FFFFFF',
      foregroundImage: './assets/brand/android-adaptive-foreground.png',
      monochromeImage: './assets/brand/android-monochrome.png',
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
    './plugins/withEarlyDeepLink.js',
    'expo-dev-client',
    'expo-secure-store',
    [
      'expo-notifications',
      {
        color: '#8A4526',
        enableRemoteNotifications: !freeAppleTeam,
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
        backgroundColor: '#FFFFFF',
        image: './assets/brand/splash-logo.png',
        imageWidth: 240,
        dark: {
          backgroundColor: '#29251F',
          image: './assets/brand/splash-logo.png',
        },
        android: {
          image: './assets/brand/splash-android.png',
          imageWidth: 288,
          backgroundColor: '#FFFFFF',
          dark: {
            image: './assets/brand/splash-android.png',
            backgroundColor: '#29251F',
          },
        },
      },
    ],
  ],
  extra: {
    freeAppleTeam,
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
