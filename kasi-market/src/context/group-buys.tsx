/**
 * 🤝 Group buys — loaded once and shared with the whole app.
 *
 * Any screen calls `useGroupBuys()` to read the current group buys, join or
 * leave one, or look one up by id. Each entry is returned as a ready-to-show
 * "view": the raw deal plus the live numbers screens care about — how many have
 * joined (including you), whether you're in, how much the group saves, and
 * whether it's still open, already unlocked, or closed.
 *
 * Which ones you've joined are saved on THIS phone (AsyncStorage), the same
 * prototype approach as the cart and accounts. Swap the storage later for the
 * real backend and none of the screens need to change.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { SEED_GROUP_BUYS, type GroupBuy } from '@/data/group-buys';

export type GroupBuyStatus = 'open' | 'unlocked' | 'closed';

/** A group buy plus the live numbers the screens display. */
export type GroupBuyView = GroupBuy & {
  /** Total joined, counting you if you're in. */
  joinedCount: number;
  /** People still needed to unlock the group price (0 once unlocked). */
  remaining: number;
  /** How full the deal is, 0–1, for the progress bar. */
  progress: number;
  /** Whether YOU have joined this one. */
  isJoined: boolean;
  /** Percentage saved per share once the group price is unlocked. */
  savingsPct: number;
  status: GroupBuyStatus;
};

type GroupBuysContextValue = {
  groupBuys: GroupBuyView[];
  loading: boolean;
  /** Ids of the group buys you've joined. */
  join: (id: string) => Promise<void>;
  leave: (id: string) => Promise<void>;
  isJoined: (id: string) => boolean;
  getById: (id: string) => GroupBuyView | undefined;
};

const JOINS_KEY = 'km_group_joins_v1';

const GroupBuysContext = createContext<GroupBuysContextValue | null>(null);

/** Build the display "view" of a deal given whether you've joined it. */
function toView(deal: GroupBuy, joined: boolean): GroupBuyView {
  const joinedCount = deal.joined + (joined ? 1 : 0);
  const remaining = Math.max(0, deal.target - joinedCount);
  const progress = deal.target > 0 ? Math.min(1, joinedCount / deal.target) : 0;
  const savingsPct =
    deal.retailPrice > 0
      ? Math.round(((deal.retailPrice - deal.groupPrice) / deal.retailPrice) * 100)
      : 0;
  const status: GroupBuyStatus =
    joinedCount >= deal.target ? 'unlocked' : deal.endsInDays <= 0 ? 'closed' : 'open';

  return { ...deal, joinedCount, remaining, progress, isJoined: joined, savingsPct, status };
}

export function GroupBuysProvider({ children }: { children: React.ReactNode }) {
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Remember which group buys this phone has joined.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(JOINS_KEY);
        if (raw) setJoinedIds(JSON.parse(raw) as string[]);
      } catch {
        // ignore — start with none joined
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (ids: string[]) => {
    setJoinedIds(ids);
    try {
      await AsyncStorage.setItem(JOINS_KEY, JSON.stringify(ids));
    } catch {
      // ignore write failures in the prototype store
    }
  };

  const join = async (id: string) => {
    if (joinedIds.includes(id)) return;
    await persist([...joinedIds, id]);
  };

  const leave = async (id: string) => {
    await persist(joinedIds.filter((x) => x !== id));
  };

  const value = useMemo<GroupBuysContextValue>(() => {
    const joinedSet = new Set(joinedIds);
    const groupBuys = SEED_GROUP_BUYS.map((deal) => toView(deal, joinedSet.has(deal.id)));
    return {
      groupBuys,
      loading,
      join,
      leave,
      isJoined: (id: string) => joinedSet.has(id),
      getById: (id: string) => groupBuys.find((g) => g.id === id),
    };
  }, [joinedIds, loading]);

  return (
    <GroupBuysContext.Provider value={value}>{children}</GroupBuysContext.Provider>
  );
}

export function useGroupBuys() {
  const ctx = useContext(GroupBuysContext);
  if (!ctx) {
    throw new Error('useGroupBuys must be used inside a <GroupBuysProvider>');
  }
  return ctx;
}
