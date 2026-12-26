import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Organic Truth',
  slug: 'ot-shop',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/brand/app-icon-ivory.png',
  scheme: 'shop.81841127734.app',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'shop.organictruth.app',
  },
  android: {
    package: 'shop.organictruth.app',
    adaptiveIcon: {
      backgroundColor: '#FAF7F2',
      foregroundImage: './assets/brand/app-icon-foreground.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: 'single',
    favicon: './assets/brand/favicon.png',
  },
  plugins: [
    'expo-router',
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
