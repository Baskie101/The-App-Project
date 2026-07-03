/**
 * 🔄 Swaps (barter) — loaded once and shared with the whole app.
 *
 * Any screen calls `useSwaps()` to read the board, mark that you've made an
 * offer on one (or withdraw it), or look one up by id. Each entry comes back as
 * a ready-to-show "view": the raw item plus whether YOU have offered on it.
 *
 * Which ones you've offered on are saved on THIS phone (AsyncStorage), the same
 * prototype approach as the cart, accounts and group buys. The actual back-and-
 * forth happens over WhatsApp. Swap the storage later for the real backend and
 * none of the screens need to change.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { SEED_SWAPS, type SwapItem } from '@/data/swaps';

export type SwapStatus = 'open' | 'offered';

/** A swap item plus the live state the screens display. */
export type SwapView = SwapItem & {
  /** Whether YOU have made an offer on this one. */
  hasOffered: boolean;
  status: SwapStatus;
};

type SwapsContextValue = {
  swaps: SwapView[];
  loading: boolean;
  makeOffer: (id: string) => Promise<void>;
  withdrawOffer: (id: string) => Promise<void>;
  hasOffered: (id: string) => boolean;
  getById: (id: string) => SwapView | undefined;
};

const OFFERS_KEY = 'km_swap_offers_v1';

const SwapsContext = createContext<SwapsContextValue | null>(null);

/** Build the display "view" of a swap given whether you've offered on it. */
function toView(item: SwapItem, offered: boolean): SwapView {
  return { ...item, hasOffered: offered, status: offered ? 'offered' : 'open' };
}

export function SwapsProvider({ children }: { children: React.ReactNode }) {
  const [offeredIds, setOfferedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Remember which swaps this phone has offered on.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(OFFERS_KEY);
        if (raw) setOfferedIds(JSON.parse(raw) as string[]);
      } catch {
        // ignore — start with none offered
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (ids: string[]) => {
    setOfferedIds(ids);
    try {
      await AsyncStorage.setItem(OFFERS_KEY, JSON.stringify(ids));
    } catch {
      // ignore write failures in the prototype store
    }
  };

  const makeOffer = async (id: string) => {
    if (offeredIds.includes(id)) return;
    await persist([...offeredIds, id]);
  };

  const withdrawOffer = async (id: string) => {
    await persist(offeredIds.filter((x) => x !== id));
  };

  const value = useMemo<SwapsContextValue>(() => {
    const offeredSet = new Set(offeredIds);
    const swaps = SEED_SWAPS.map((item) => toView(item, offeredSet.has(item.id)));
    return {
      swaps,
      loading,
      makeOffer,
      withdrawOffer,
      hasOffered: (id: string) => offeredSet.has(id),
      getById: (id: string) => swaps.find((s) => s.id === id),
    };
  }, [offeredIds, loading]);

  return <SwapsContext.Provider value={value}>{children}</SwapsContext.Provider>;
}

export function useSwaps() {
  const ctx = useContext(SwapsContext);
  if (!ctx) {
    throw new Error('useSwaps must be used inside a <SwapsProvider>');
  }
  return ctx;
}
