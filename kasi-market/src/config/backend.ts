/**
 * ⚙️ Backend configuration — where your listings are stored.
 *
 * THE APP WORKS RIGHT NOW with no setup: listings are saved on this device.
 *
 * When you're ready for a REAL worldwide shared database (so every user sees
 * every seller's listings), create a free project at https://supabase.com and
 * paste your two values below. Step-by-step guide: see SETUP-DATABASE.md.
 *
 * Leave these blank to keep using on-device storage.
 */

export const SUPABASE_URL = ''; // e.g. 'https://abcdefgh.supabase.co'
export const SUPABASE_ANON_KEY = ''; // the long "anon public" key from Supabase

/** True once both Supabase values above are filled in. */
export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.trim().length > 0 && SUPABASE_ANON_KEY.trim().length > 0;
}
