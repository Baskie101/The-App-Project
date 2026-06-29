/**
 * Supabase backend — a REAL shared worldwide database.
 *
 * Once you add your Supabase URL + key (see src/config/backend.ts) and create
 * the `listings` table (see SETUP-DATABASE.md), every seller's listing is
 * stored in the cloud and visible to everyone, everywhere.
 *
 * We talk to Supabase with plain `fetch` over its built-in REST API, so there's
 * no heavy library to install or break.
 */

import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config/backend';
import { SEED_LISTINGS, type Listing } from '@/data/listings';
import type { CurrencyCode } from '@/constants/currencies';
import type { ListingsBackend, NewListingInput } from './types';

const REST = () => `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/listings`;

const headers = () => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
});

// Database rows use snake_case; the app uses camelCase. Translate between them.
type Row = {
  id: string;
  title: string;
  price: number;
  currency: string;
  category: string;
  business: string;
  location: string;
  country: string;
  description: string;
  image: string;
  phone: string;
  rating: number | null;
  featured: boolean | null;
};

function rowToListing(row: Row): Listing {
  return {
    id: row.id,
    title: row.title,
    price: Number(row.price),
    currency: row.currency as CurrencyCode,
    category: row.category,
    business: row.business,
    location: row.location,
    country: row.country,
    description: row.description,
    image: row.image,
    phone: row.phone,
    rating: row.rating ?? 0,
    featured: row.featured ?? false,
    userPosted: true,
  };
}

const fallbackImage = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/600`;

export const supabaseBackend: ListingsBackend = {
  name: 'supabase',

  async list() {
    const res = await fetch(`${REST()}?select=*&order=created_at.desc`, {
      headers: headers(),
    });
    if (!res.ok) {
      throw new Error(`Supabase list failed (${res.status})`);
    }
    const rows = (await res.json()) as Row[];
    // Cloud listings first, then the demo seeds so the app is never empty.
    return [...rows.map(rowToListing), ...SEED_LISTINGS];
  },

  async create(input: NewListingInput) {
    const body = {
      title: input.title,
      price: input.price,
      currency: input.currency,
      category: input.category,
      business: input.business,
      location: input.location,
      country: input.country,
      description: input.description,
      phone: input.phone,
      image: input.image?.trim() || fallbackImage(input.title),
      rating: 0,
      featured: false,
    };
    const res = await fetch(REST(), {
      method: 'POST',
      headers: { ...headers(), Prefer: 'return=representation' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`Supabase create failed (${res.status})`);
    }
    const [row] = (await res.json()) as Row[];
    return rowToListing(row);
  },
};
