import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from './env.js';

export const ONECARE_SCHEMA = 'onecare';

let supabaseAdmin: SupabaseClient<any, 'onecare'> | null = null;

export function getSupabaseAdmin(): SupabaseClient<any, 'onecare'> | null {
  if (!isSupabaseConfigured) return null;
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.resolvedSupabaseAnonKey;
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(env.resolvedSupabaseUrl, key, {
      db: { schema: ONECARE_SCHEMA },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAdmin;
}

export function getSupabaseForToken(token: string): SupabaseClient<any, 'onecare'> | null {
  if (!isSupabaseConfigured || !env.resolvedSupabaseAnonKey) return getSupabaseAdmin();
  return createClient(env.resolvedSupabaseUrl, env.resolvedSupabaseAnonKey, {
    db: { schema: ONECARE_SCHEMA },
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
