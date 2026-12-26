import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { createStubCustomerAccountAuth } from '@/auth/stubAuth';
import { isMockCatalogMode } from '@/config/env';
import {
  filterHeroBanners,
  filterInAppMessages,
  filterPerkBanner,
  filterPerkBanners,
} from '@/remoteConfig/filter';
import { loadRemoteConfig, REMOTE_CONFIG_CACHE_KEY } from '@/remoteConfig/load';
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

const RemoteConfigContext = createContext<RemoteConfigContextValue | null>(null);
const auth = createStubCustomerAccountAuth();

export function RemoteConfigProvider({ children }: { children: ReactNode }) {
  const [document, setDocument] = useState<RemoteConfigDocument | null>(null);
  const [source, setSource] = useState('bundled');
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const now = useMemo(() => new Date(), []);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const session = await auth.getSession();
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
      setSignedIn(Boolean(session));
      setDocument(snapshot.document);
      setSource(snapshot.source);
      setDismissed(stored ? (JSON.parse(stored) as string[]) : []);
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<RemoteConfigContextValue>(() => {
    const heroes = document ? filterHeroBanners(document.heroBanners, now) : [];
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
      perks: document ? filterPerkBanners(document.perkBanners, now) : [],
      message: messages[0] ?? null,
      seasonalTab: (() => {
        const resolved = resolveSeasonalTab(now, document?.seasonalTabs ?? []);
        if (!isMockCatalogMode() && resolved.liveCollectionHandle) {
          return { ...resolved, collectionHandle: resolved.liveCollectionHandle };
        }
        return resolved;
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
  }, [dismissed, document, now, signedIn, source]);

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
