/**
 * 📦 Listings — loaded once and shared with the whole app.
 *
 * Any screen calls `useListings()` to read the current listings, refresh them,
 * look one up by id, or add a new one. Where the data actually lives (this
 * device or the Supabase cloud) is decided in src/data/backend.
 */

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { backend, type NewListingInput } from '@/data/backend';
import type { Listing } from '@/data/listings';

type ListingsContextValue = {
  listings: Listing[];
  loading: boolean;
  error: string | null;
  /** Where listings are stored right now: 'local' (this phone) or 'supabase'. */
  source: 'local' | 'supabase';
  refresh: () => Promise<void>;
  addListing: (input: NewListingInput) => Promise<Listing>;
  getById: (id: string) => Listing | undefined;
};

const ListingsContext = createContext<ListingsContextValue | null>(null);

export function ListingsProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      setError(null);
      const data = await backend.list();
      setListings(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load listings.');
    } finally {
      setLoading(false);
    }
  };

  // Load once when the app starts.
  useEffect(() => {
    refresh();
  }, []);

  const addListing = async (input: NewListingInput) => {
    const created = await backend.create(input);
    // Show it immediately, then re-sync from the backend.
    setListings((prev) => [created, ...prev]);
    return created;
  };

  const value = useMemo<ListingsContextValue>(
    () => ({
      listings,
      loading,
      error,
      source: backend.name,
      refresh,
      addListing,
      getById: (id: string) => listings.find((l) => l.id === id),
    }),
    [listings, loading, error],
  );

  return <ListingsContext.Provider value={value}>{children}</ListingsContext.Provider>;
}

export function useListings() {
  const ctx = useContext(ListingsContext);
  if (!ctx) {
    throw new Error('useListings must be used inside a <ListingsProvider>');
  }
  return ctx;
}
