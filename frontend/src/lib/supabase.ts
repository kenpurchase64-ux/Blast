import { createClient } from '@supabase/supabase-js';

/**
 * Direct Supabase client for client-side auth/session use.
 * Note: the app's data access goes through the NestJS API (see config/api.ts);
 * this client is for Supabase Auth and realtime features.
 */
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'public-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
