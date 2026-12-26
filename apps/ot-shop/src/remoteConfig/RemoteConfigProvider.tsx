import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Linking } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { customerAccountFetch } from '@/auth/customerAccountApi';
import { isMockCatalogMode } from '@/config/env';
import { shouldSuppressWelcome } from '@/e2e/mode';
import { isShopperDeepLink } from '@/linking/deepLink';
import bundled from '@/remoteConfig/bundled.json';
import {
  canSeeEarlyAccess,
  filterHeroBanners,
  filterInAppMessages,
  filterPerkBanner,
  filterPerkBanners,
  matchesAudience,
} from '@/remoteConfig/filter';
import { loadRemoteConfig, REMOTE_CONFIG_CACHE_KEY } from '@/remoteConfig/load';
import { parseRemoteConfig } from '@/remoteConfig/parse';
import type {
  HeroBannerConfig,
  InAppMessageConfig,
  PerkBannerConfig,
  RemoteConfigDocument,
} from '@/remoteConfig/types';
import {
  resolveSeasonalTab,
  type ResolvedSeasonalTab,
} from '@/seasonal/resolveSeasonalTab';

type RemoteConfigContextValue = {
  ready: boolean;
  document: RemoteConfigDocument | null;
  source: string;
  hero: HeroBannerConfig | null;
  perk: PerkBannerConfig | null;
  perks: PerkBannerConfig[];
  message: InAppMessageConfig | null;
  seasonalTab: ResolvedSeasonalTab;
  dismissMessage: (id: string) => void;
};

const bundledDocument = parseRemoteConfig(bundled);

const RemoteConfigContext = createContext<RemoteConfigContextValue | null>(null);
export function RemoteConfigProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [document, setDocument] = useState<RemoteConfigDocument | null>(bundledDocument);
  const [source, setSource] = useState('bundled');
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const signedIn = Boolean(auth.session);
  const [now, setNow] = useState(() => new Date());
  const [launchChecked, setLaunchChecked] = useState(false);
  const [deepLinkLaunch, setDeepLinkLaunch] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Linking.getInitialURL()
      .then((url) => {
        if (!cancelled) {
          setDeepLinkLaunch(isShopperDeepLink(url));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDeepLinkLaunch(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLaunchChecked(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const snapshot = await loadRemoteConfig({
        cache: {
          read: () => AsyncStorage.getItem(REMOTE_CONFIG_CACHE_KEY),
          write: (value) => AsyncStorage.setItem(REMOTE_CONFIG_CACHE_KEY, value),
        },
      });
      const stored = await AsyncStorage.getItem('ot-shop.dismissed-messages.v1');
      if (cancelled) {
        return;
      }
      setDocument(snapshot.document);
      setSource(snapshot.source);
      setDismissed(stored ? (JSON.parse(stored) as string[]) : []);
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!auth.session) {
      return;
    }
    void customerAccountFetch<{ customer: { tags?: string[] | null } }>(
      'query CustomerTags { customer { tags } }',
    )
      .then((data) => setTags(data.customer.tags ?? []))
      .catch(() => setTags([]));
  }, [auth.session]);

  const value = useMemo<RemoteConfigContextValue>(() => {
    const customerTags = signedIn ? tags : [];
    const heroes = document
      ? filterHeroBanners(document.heroBanners, now).filter(
          (banner) => banner.kind !== 'early-access' || canSeeEarlyAccess(customerTags),
        )
      : [];
    const messages = document
      ? filterInAppMessages(document.inAppMessages, now, signedIn).filter(
          (item) => !dismissed.includes(item.id),
        )
      : [];

    return {
      ready: document !== null,
      document,
      source,
      hero: heroes[0] ?? null,
      perk: document ? filterPerkBanner(document.perkBanner, now) : null,
      perks: document
        ? filterPerkBanners(document.perkBanners, now, signedIn, customerTags)
        : [],
      message:
        !launchChecked || deepLinkLaunch || shouldSuppressWelcome()
          ? null
          : (messages[0] ?? null),
      seasonalTab: (() => {
        const bundledTabs = bundledDocument?.seasonalTabs ?? [];
        const campaigns = (document?.seasonalTabs ?? bundledTabs).filter(
          (campaign) =>
            !campaign.audience || matchesAudience(campaign.audience, signedIn),
        );
        const resolved = resolveSeasonalTab(now, campaigns);
        const bundledActive = resolveSeasonalTab(now, bundledTabs);
        const fallbackCollectionHandle = isMockCatalogMode()
          ? bundledActive.collectionHandle
          : bundledActive.liveCollectionHandle || bundledActive.collectionHandle;
        if (!isMockCatalogMode() && resolved.liveCollectionHandle) {
          return {
            ...resolved,
            collectionHandle: resolved.liveCollectionHandle,
            fallbackCollectionHandle,
          };
        }
        return { ...resolved, fallbackCollectionHandle };
      })(),
      dismissMessage: (id: string) => {
        setDismissed((current) => {
          const next = current.includes(id) ? current : [...current, id];
          void AsyncStorage.setItem(
            'ot-shop.dismissed-messages.v1',
            JSON.stringify(next),
          );
          return next;
        });
      },
    };
  }, [deepLinkLaunch, dismissed, document, launchChecked, now, signedIn, source, tags]);

  return (
    <RemoteConfigContext.Provider value={value}>{children}</RemoteConfigContext.Provider>
  );
}

export function useRemoteConfig(): RemoteConfigContextValue {
  const value = useContext(RemoteConfigContext);
  if (!value) {
    throw new Error('useRemoteConfig must be used within RemoteConfigProvider');
  }
  return value;
}
