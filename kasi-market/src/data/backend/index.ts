/**
 * Picks which backend to use. If you've configured Supabase, listings live in
 * the cloud and are shared worldwide. Otherwise they're saved on this device.
 *
 * The rest of the app imports `backend` from here and never has to care which.
 */

import { isSupabaseConfigured } from '@/config/backend';
import { localBackend } from './local';
import { supabaseBackend } from './supabase';
import type { ListingsBackend } from './types';

export const backend: ListingsBackend = isSupabaseConfigured()
  ? supabaseBackend
  : localBackend;

export type { ListingsBackend, NewListingInput } from './types';
