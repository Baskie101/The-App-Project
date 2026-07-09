/**
 * The shared "shape" of a listings backend. Both the on-device store and the
 * Supabase store follow this, so the rest of the app never needs to know or
 * care which one is active.
 */

import type { Listing } from '@/data/listings';

/** The fields a seller fills in when posting (the app fills in the rest). */
export type NewListingInput = {
  title: string;
  price: number;
  currency: Listing['currency'];
  category: string;
  business: string;
  location: string;
  country: string;
  phone: string;
  description: string;
  image?: string;
  /** The seller's own trade-agreement terms for this product (optional). */
  agreementTerms?: string;
};

export type ListingsBackend = {
  /** Which backend is running — handy for showing the user where data lives. */
  name: 'local' | 'supabase';
  /** Fetch all listings to show in the app. */
  list: () => Promise<Listing[]>;
  /** Create a new listing and return the saved version. */
  create: (input: NewListingInput) => Promise<Listing>;
};
