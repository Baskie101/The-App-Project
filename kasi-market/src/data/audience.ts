/**
 * 📧 Mailing list (your "audience") — where people's emails are collected so you
 * can email them updates, deals and news later.
 *
 * Like listings, this works with ZERO setup: while you test, subscribers are
 * saved on this phone. The moment you fill in your Supabase keys
 * (src/config/backend.ts) and create the `subscribers` table (see
 * SETUP-DATABASE.md), every new email lands in ONE central cloud list that you
 * can see and export from your Supabase dashboard. No other code changes needed
 * — the exact same "swap the storage" pattern as listings and accounts.
 *
 * Privacy note: we record `marketingOptIn` — true only when the person actually
 * ticked "keep me updated". Only email people who opted in. (In South Africa,
 * POPIA expects explicit consent before marketing.)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  isSupabaseConfigured,
} from '@/config/backend';

/** What we collect when someone joins the list. */
export type SubscribeInput = {
  email: string;
  name?: string;
  role?: string;
  /** true = they ticked "keep me updated" (OK to send them marketing). */
  marketingOptIn: boolean;
  /** Where the email came from, e.g. 'signup' or 'newsletter-box'. */
  source?: string;
};

export type AudienceBackend = {
  /** Which store is running: 'local' (this phone) or 'supabase' (the cloud). */
  name: 'local' | 'supabase';
  /** Add (or update) an email on the mailing list. Safe to call more than once. */
  subscribe: (input: SubscribeInput) => Promise<void>;
};

const cleanEmail = (email: string) => email.trim().toLowerCase();

// ── On-device store (works with no setup) ──────────────────────────────────

const STORAGE_KEY = 'km_subscribers_v1';

type StoredSubscriber = {
  email: string;
  name?: string;
  role?: string;
  marketingOptIn: boolean;
  source?: string;
  createdAt: string;
};

async function readSubscribers(): Promise<StoredSubscriber[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSubscriber[]) : [];
  } catch {
    return [];
  }
}

const localAudience: AudienceBackend = {
  name: 'local',

  async subscribe(input) {
    const email = cleanEmail(input.email);
    if (!email) return;

    const existing = await readSubscribers();
    // One row per email — a repeat subscribe just updates the earlier one.
    const withoutThisEmail = existing.filter((s) => s.email !== email);
    const row: StoredSubscriber = {
      email,
      name: input.name?.trim() || undefined,
      role: input.role,
      marketingOptIn: input.marketingOptIn,
      source: input.source,
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([row, ...withoutThisEmail]),
    );
  },
};

// ── Supabase store (one central worldwide list) ────────────────────────────

// `on_conflict=email` + merge-duplicates = "add it, or update it if the email
// is already on the list" — so nobody is ever listed twice.
const REST = () =>
  `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/subscribers?on_conflict=email`;

const headers = () => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'resolution=merge-duplicates',
});

const supabaseAudience: AudienceBackend = {
  name: 'supabase',

  async subscribe(input) {
    const email = cleanEmail(input.email);
    if (!email) return;

    const body = {
      email,
      name: input.name?.trim() || null,
      role: input.role ?? null,
      marketing_opt_in: input.marketingOptIn,
      source: input.source ?? null,
    };
    const res = await fetch(REST(), {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`Subscribe failed (${res.status})`);
    }
  },
};

/**
 * The active mailing list — Supabase if you've added your keys, otherwise this
 * phone. The rest of the app just calls `audience.subscribe(...)`.
 */
export const audience: AudienceBackend = isSupabaseConfigured()
  ? supabaseAudience
  : localAudience;
