import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const ONECARE_SCHEMA = 'onecare';

export const isSupabaseClientConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('your-project-ref')
);

export const supabase = isSupabaseClientConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      db: { schema: ONECARE_SCHEMA },
    })
  : null;
