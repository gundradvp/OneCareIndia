import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../.env' });
dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  SUPABASE_URL: z.string().optional().default(''),
  VITE_SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  VITE_SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
});

const raw = envSchema.parse(process.env);

export const env = {
  ...raw,
  resolvedSupabaseUrl: raw.SUPABASE_URL || raw.VITE_SUPABASE_URL,
  resolvedSupabaseAnonKey: raw.SUPABASE_ANON_KEY || raw.VITE_SUPABASE_ANON_KEY,
};

export const isSupabaseConfigured = Boolean(
  env.resolvedSupabaseUrl &&
    (env.SUPABASE_SERVICE_ROLE_KEY || env.resolvedSupabaseAnonKey) &&
    !env.resolvedSupabaseUrl.includes('your-project-ref')
);
