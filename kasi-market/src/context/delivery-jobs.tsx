/**
 * 📦 Delivery jobs — loaded once and shared with the whole app.
 *
 * Any screen calls `useDeliveryJobs()` to read the board, accept or release a
 * job, or look one up by id. Each entry comes back as a ready-to-show "view":
 * the raw job plus whether YOU have accepted it and its current status.
 *
 * Which jobs you've accepted are saved on THIS phone (AsyncStorage), the same
 * prototype approach as the cart, accounts and group buys. Swap the storage
 * later for the real backend and none of the screens need to change.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import type { CurrencyCode } from '@/constants/currencies';
import { SEED_DELIVERY_JOBS, type DeliveryJob, type DeliverySize } from '@/data/delivery-jobs';

export type DeliveryStatus = 'open' | 'accepted';

/** A delivery job plus the live state the screens display. */
export type DeliveryJobView = DeliveryJob & {
  /** Whether YOU have accepted this job. */
  isAccepted: boolean;
  status: DeliveryStatus;
};

/** What a person fills in when requesting a delivery. */
export type NewDeliveryInput = {
  title: string;
  description: string;
  pickup: string;
  dropoff: string;
  area: string;
  pay: number;
  size: DeliverySize;
  whenNeeded: string;
  postedBy: string;
  phone: string;
  category?: string;
  currency?: CurrencyCode;
};

type DeliveryJobsContextValue = {
  jobs: DeliveryJobView[];
  loading: boolean;
  accept: (id: string) => Promise<void>;
  release: (id: string) => Promise<void>;
  isAccepted: (id: string) => boolean;
  getById: (id: string) => DeliveryJobView | undefined;
  /** Post a new delivery request; returns the created job. */
  addJob: (input: NewDeliveryInput) => Promise<DeliveryJob>;
};

const ACCEPTED_KEY = 'km_delivery_accepted_v1';
const POSTED_KEY = 'km_delivery_posted_v1';

const DeliveryJobsContext = createContext<DeliveryJobsContextValue | null>(null);

/** Build the display "view" of a job given whether you've accepted it. */
function toView(job: DeliveryJob, accepted: boolean): DeliveryJobView {
  return { ...job, isAccepted: accepted, status: accepted ? 'accepted' : 'open' };
}

export function DeliveryJobsProvider({ children }: { children: React.ReactNode }) {
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [postedJobs, setPostedJobs] = useState<DeliveryJob[]>([]);
  const [loading, setLoading] = useState(true);

  // Remember which jobs this phone has accepted, and any it has posted.
  useEffect(() => {
    (async () => {
      try {
        const [rawAccepted, rawPosted] = await Promise.all([
          AsyncStorage.getItem(ACCEPTED_KEY),
          AsyncStorage.getItem(POSTED_KEY),
        ]);
        if (rawAccepted) setAcceptedIds(JSON.parse(rawAccepted) as string[]);
        if (rawPosted) setPostedJobs(JSON.parse(rawPosted) as DeliveryJob[]);
      } catch {
        // ignore — start empty
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (ids: string[]) => {
    setAcceptedIds(ids);
    try {
      await AsyncStorage.setItem(ACCEPTED_KEY, JSON.stringify(ids));
    } catch {
      // ignore write failures in the prototype store
    }
  };

  const accept = async (id: string) => {
    if (acceptedIds.includes(id)) return;
    await persist([...acceptedIds, id]);
  };

  const release = async (id: string) => {
    await persist(acceptedIds.filter((x) => x !== id));
  };

  const addJob = async (input: NewDeliveryInput): Promise<DeliveryJob> => {
    const id = `dj-user-${Date.now()}`;
    const job: DeliveryJob = {
      id,
      title: input.title.trim(),
      description: input.description.trim(),
      // Give it a stable demo photo based on its id, like the seed data.
      image: `https://picsum.photos/seed/${id}/800/600`,
      category: input.category?.trim() || 'Parcel',
      pickup: input.pickup.trim(),
      dropoff: input.dropoff.trim(),
      area: input.area.trim(),
      country: 'South Africa',
      currency: input.currency ?? 'ZAR',
      pay: Math.max(0, Math.round(input.pay)),
      // Rough distance placeholder until we add maps; keeps the card complete.
      distanceKm: 0,
      size: input.size,
      whenNeeded: input.whenNeeded.trim(),
      postedBy: input.postedBy.trim() || 'You',
      phone: input.phone.trim(),
      userPosted: true,
    };
    const next = [job, ...postedJobs];
    setPostedJobs(next);
    try {
      await AsyncStorage.setItem(POSTED_KEY, JSON.stringify(next));
    } catch {
      // ignore write failures in the prototype store
    }
    return job;
  };

  const value = useMemo<DeliveryJobsContextValue>(() => {
    const acceptedSet = new Set(acceptedIds);
    // Newest first: the person's own posted requests, then the seed board.
    const all = [...postedJobs, ...SEED_DELIVERY_JOBS];
    const jobs = all.map((job) => toView(job, acceptedSet.has(job.id)));
    return {
      jobs,
      loading,
      accept,
      release,
      addJob,
      isAccepted: (id: string) => acceptedSet.has(id),
      getById: (id: string) => jobs.find((j) => j.id === id),
    };
  }, [acceptedIds, postedJobs, loading]);

  return (
    <DeliveryJobsContext.Provider value={value}>{children}</DeliveryJobsContext.Provider>
  );
}

export function useDeliveryJobs() {
  const ctx = useContext(DeliveryJobsContext);
  if (!ctx) {
    throw new Error('useDeliveryJobs must be used inside a <DeliveryJobsProvider>');
  }
  return ctx;
}
