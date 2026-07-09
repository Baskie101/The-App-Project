/**
 * On-device backend — works with zero setup.
 *
 * Listings a user posts are saved to this phone's storage (AsyncStorage), so
 * they survive closing and reopening the app. The built-in demo listings
 * (SEED_LISTINGS) are always shown too, so the marketplace never looks empty.
 *
 * Note: this is per-device — posts are NOT shared with other people's phones.
 * For a real shared worldwide marketplace, switch to Supabase (see config).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { SEED_LISTINGS, type Listing } from '@/data/listings';
import type { ListingsBackend, NewListingInput } from './types';

const STORAGE_KEY = 'km_user_listings_v1';

async function readUserListings(): Promise<Listing[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Listing[]) : [];
  } catch {
    return [];
  }
}

async function writeUserListings(listings: Listing[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
}

// A nice default photo when a seller doesn't add one.
const fallbackImage = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/600`;

export const localBackend: ListingsBackend = {
  name: 'local',

  async list() {
    const userListings = await readUserListings();
    // User's own posts first, then the demo listings.
    return [...userListings, ...SEED_LISTINGS];
  },

  async create(input: NewListingInput) {
    const id = `local-${Date.now()}`;
    const listing: Listing = {
      id,
      title: input.title,
      price: input.price,
      currency: input.currency,
      category: input.category,
      business: input.business,
      location: input.location,
      country: input.country,
      description: input.description,
      phone: input.phone,
      image: input.image?.trim() || fallbackImage(input.title || id),
      rating: 0,
      agreementTerms: input.agreementTerms?.trim() || undefined,
      userPosted: true,
    };
    const existing = await readUserListings();
    await writeUserListings([listing, ...existing]);
    return listing;
  },
};
